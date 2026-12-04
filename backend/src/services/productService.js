import { Product } from '../models/Product.js';
import { Review } from '../models/Review.js';
import { ApiError } from '../middleware/errorMiddleware.js';

const SORT_MAP = {
  featured: { isFeatured: -1, createdAt: 1 },
  'price-asc': { price: 1, createdAt: 1 },
  'price-desc': { price: -1, createdAt: 1 },
  'rating-desc': { rating: -1, reviewCount: -1 },
};

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export async function listProducts(query) {
  const { q, category, minPrice, maxPrice, inStock, featured, sort, page, limit } = query;

  const filter = { isActive: true };

  if (category) {
    const categorySlugs = category
      .split(',')
      .map((s) => s.trim().toLowerCase())
      .filter(Boolean);

    if (categorySlugs.length === 1) {
      filter.categorySlug = categorySlugs[0];
    } else if (categorySlugs.length > 1) {
      filter.categorySlug = { $in: categorySlugs };
    }
  }

  if (minPrice !== undefined || maxPrice !== undefined) {
    filter.price = {};
    if (minPrice !== undefined) filter.price.$gte = minPrice;
    if (maxPrice !== undefined) filter.price.$lte = maxPrice;
  }

  if (inStock === true) {
    filter.stock = { $gt: 0 };
  } else if (inStock === false) {
    filter.stock = { $lte: 0 };
  }

  if (featured !== undefined) {
    filter.isFeatured = featured;
  }

  if (q) {
    const pattern = new RegExp(escapeRegex(q), 'i');
    filter.$or = [
      { name: pattern },
      { subtitle: pattern },
      { description: pattern },
      { categoryLabel: pattern },
      { highlights: pattern },
    ];
  }

  const skip = (page - 1) * limit;
  const sortClause = SORT_MAP[sort] || SORT_MAP.featured;

  const [items, total] = await Promise.all([
    Product.find(filter)
      .sort(sortClause)
      .skip(skip)
      .limit(limit)
      .lean({ virtuals: true }),
    Product.countDocuments(filter),
  ]);

  return {
    items,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  };
}

export async function getProductDetailsBySlug(slug) {
  const product = await Product.findOne({ slug, isActive: true }).lean({ virtuals: true });
  if (!product) {
    throw new ApiError(404, `Product not found: ${slug}`);
  }

  const [reviews, relatedProducts] = await Promise.all([
    Review.find({ product: product._id }).sort({ createdAt: -1 }).limit(10).lean(),
    Product.find({
      isActive: true,
      _id: { $ne: product._id },
      $or: [{ categorySlug: product.categorySlug }, { isFeatured: true }],
    })
      .sort({ isFeatured: -1, rating: -1 })
      .limit(3)
      .lean({ virtuals: true }),
  ]);

  return {
    product,
    reviews,
    relatedProducts,
  };
}

