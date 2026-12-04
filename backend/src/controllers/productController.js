import { asyncHandler } from '../utils/asyncHandler.js';
import { getProductDetailsBySlug, listProducts } from '../services/productService.js';

export const getProducts = asyncHandler(async (req, res) => {
  const result = await listProducts(req.validatedQuery);
  res.json({
    success: true,
    data: result.items,
    pagination: result.pagination,
  });
});

export const getProductBySlug = asyncHandler(async (req, res) => {
  const { slug } = req.validatedParams;
  const result = await getProductDetailsBySlug(slug);
  res.json({
    success: true,
    data: result,
  });
});

