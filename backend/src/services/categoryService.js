import { Category } from '../models/Category.js';
import { ApiError } from '../middleware/errorMiddleware.js';

export async function listActiveCategories() {
  return Category.find({ isActive: true }).sort({ displayOrder: 1, name: 1 }).lean();
}

export async function getActiveCategoryBySlug(slug) {
  const category = await Category.findOne({ slug, isActive: true }).lean();
  if (!category) {
    throw new ApiError(404, `Category not found: ${slug}`);
  }
  return category;
}

