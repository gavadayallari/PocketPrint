import { asyncHandler } from '../utils/asyncHandler.js';
import {
  getActiveCategoryBySlug,
  listActiveCategories,
} from '../services/categoryService.js';

export const getCategories = asyncHandler(async (_req, res) => {
  const categories = await listActiveCategories();
  res.json({
    success: true,
    count: categories.length,
    data: categories,
  });
});

export const getCategoryBySlug = asyncHandler(async (req, res) => {
  const { slug } = req.validatedParams;
  const category = await getActiveCategoryBySlug(slug);
  res.json({
    success: true,
    data: category,
  });
});

