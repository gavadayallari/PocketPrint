import { asyncHandler } from '../utils/asyncHandler.js';
import { createProductReview, listReviewsForProduct } from '../services/reviewService.js';

export const getProductReviews = asyncHandler(async (req, res) => {
  const { productId } = req.validatedParams;
  const reviews = await listReviewsForProduct(productId);
  res.json({
    success: true,
    count: reviews.length,
    data: reviews,
  });
});

export const postProductReview = asyncHandler(async (req, res) => {
  const { productId } = req.validatedParams;
  const review = await createProductReview(req.user, productId, req.validatedBody);
  res.status(201).json({
    success: true,
    message: 'Review submitted.',
    data: review,
  });
});
