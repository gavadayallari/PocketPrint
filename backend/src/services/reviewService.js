import { Review } from '../models/Review.js';
import { Product } from '../models/Product.js';
import { Order } from '../models/Order.js';
import { ApiError } from '../middleware/errorMiddleware.js';

export async function listReviewsForProduct(productId) {
  const exists = await Product.exists({ _id: productId, isActive: true });
  if (!exists) {
    throw new ApiError(404, 'Product not found');
  }

  return Review.find({ product: productId }).sort({ createdAt: -1 }).lean();
}

export async function createProductReview(user, productId, { rating, title, comment }) {
  const product = await Product.findOne({ _id: productId, isActive: true });
  if (!product) {
    throw new ApiError(404, 'Product not found.');
  }

  const existing = await Review.findOne({ product: productId, user: user._id });
  if (existing) {
    throw new ApiError(409, 'You have already reviewed this product.');
  }

  const verifiedOrder = await Order.exists({
    user: user._id,
    paymentStatus: 'paid',
    'items.product': product._id,
  });

  const review = await Review.create({
    product: product._id,
    user: user._id,
    authorName: user.name,
    authorRole: verifiedOrder ? 'Verified Buyer' : 'Customer',
    rating,
    title: title || '',
    comment,
    isVerifiedPurchase: Boolean(verifiedOrder),
    isDemo: false,
  });

  const stats = await Review.aggregate([
    { $match: { product: product._id } },
    {
      $group: {
        _id: '$product',
        avgRating: { $avg: '$rating' },
        count: { $sum: 1 },
      },
    },
  ]);

  if (stats[0]) {
    product.rating = Number(stats[0].avgRating.toFixed(1));
    product.reviewCount = stats[0].count;
    await product.save();
  }

  return review.toObject();
}
