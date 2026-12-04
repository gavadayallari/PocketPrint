import { ApiError } from '../middleware/errorMiddleware.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { isCloudinaryConfigured, uploadProductImageBuffer } from '../services/uploadService.js';
import {
  createAdminCategory,
  createAdminCoupon,
  createAdminProduct,
  deleteAdminCategory,
  deleteAdminCoupon,
  deleteAdminProduct,
  getDashboardAnalytics,
  getSalesReport,
  listAdminCategories,
  listAdminCoupons,
  listAdminCustomers,
  listAdminOrders,
  listAdminProducts,
  updateAdminCategory,
  updateAdminCoupon,
  updateAdminCustomerStatus,
  updateAdminOrderStatus,
  updateAdminProduct,
  updateAdminProductStock,
} from '../services/adminService.js';

export const getAnalytics = asyncHandler(async (_req, res) => {
  const data = await getDashboardAnalytics();
  res.json({ success: true, data });
});

export const getProducts = asyncHandler(async (_req, res) => {
  const products = await listAdminProducts();
  res.json({ success: true, count: products.length, data: products });
});

export const createProduct = asyncHandler(async (req, res) => {
  const product = await createAdminProduct(req.validatedBody);
  res.status(201).json({ success: true, message: 'Product created.', data: product });
});

export const updateProduct = asyncHandler(async (req, res) => {
  const { id } = req.validatedParams;
  const product = await updateAdminProduct(id, req.validatedBody);
  res.json({ success: true, message: 'Product updated.', data: product });
});

export const updateProductStock = asyncHandler(async (req, res) => {
  const { id } = req.validatedParams;
  const { stock } = req.validatedBody;
  const product = await updateAdminProductStock(id, stock);
  res.json({ success: true, message: 'Inventory updated.', data: product });
});

export const deleteProduct = asyncHandler(async (req, res) => {
  const { id } = req.validatedParams;
  const deleted = await deleteAdminProduct(id);
  res.json({ success: true, message: 'Product deleted.', data: deleted });
});

export const getUploadStatus = asyncHandler(async (_req, res) => {
  res.json({
    success: true,
    data: { configured: isCloudinaryConfigured() },
  });
});

export const uploadProductImage = asyncHandler(async (req, res) => {
  if (!req.file) {
    throw new ApiError(400, 'Please select an image file to upload.');
  }
  const uploaded = await uploadProductImageBuffer(req.file.buffer, req.file.mimetype);
  res.status(201).json({
    success: true,
    message: 'Image uploaded to Cloudinary.',
    data: uploaded,
  });
});

export const getCategories = asyncHandler(async (_req, res) => {
  const categories = await listAdminCategories();
  res.json({ success: true, count: categories.length, data: categories });
});

export const createCategory = asyncHandler(async (req, res) => {
  const category = await createAdminCategory(req.validatedBody);
  res.status(201).json({ success: true, message: 'Category created.', data: category });
});

export const updateCategory = asyncHandler(async (req, res) => {
  const { id } = req.validatedParams;
  const category = await updateAdminCategory(id, req.validatedBody);
  res.json({ success: true, message: 'Category updated.', data: category });
});

export const deleteCategory = asyncHandler(async (req, res) => {
  const { id } = req.validatedParams;
  const deleted = await deleteAdminCategory(id);
  res.json({ success: true, message: 'Category deleted.', data: deleted });
});

export const getOrders = asyncHandler(async (req, res) => {
  const orders = await listAdminOrders(req.validatedQuery);
  res.json({ success: true, count: orders.length, data: orders });
});

export const updateOrderStatus = asyncHandler(async (req, res) => {
  const { id } = req.validatedParams;
  const order = await updateAdminOrderStatus(id, req.validatedBody);
  res.json({ success: true, message: 'Order status updated.', data: order });
});

export const getCustomers = asyncHandler(async (_req, res) => {
  const customers = await listAdminCustomers();
  res.json({ success: true, count: customers.length, data: customers });
});

export const updateCustomerStatus = asyncHandler(async (req, res) => {
  const { id } = req.validatedParams;
  const { isActive } = req.validatedBody;
  const updated = await updateAdminCustomerStatus(req.user._id, id, isActive);
  res.json({ success: true, message: 'Customer status updated.', data: updated });
});

export const getCoupons = asyncHandler(async (_req, res) => {
  const coupons = await listAdminCoupons();
  res.json({ success: true, count: coupons.length, data: coupons });
});

export const createCoupon = asyncHandler(async (req, res) => {
  const coupon = await createAdminCoupon(req.validatedBody);
  res.status(201).json({ success: true, message: 'Coupon created.', data: coupon });
});

export const updateCoupon = asyncHandler(async (req, res) => {
  const { id } = req.validatedParams;
  const coupon = await updateAdminCoupon(id, req.validatedBody);
  res.json({ success: true, message: 'Coupon updated.', data: coupon });
});

export const deleteCoupon = asyncHandler(async (req, res) => {
  const { id } = req.validatedParams;
  const deleted = await deleteAdminCoupon(id);
  res.json({ success: true, message: 'Coupon deleted.', data: deleted });
});

export const getReports = asyncHandler(async (req, res) => {
  const { days } = req.validatedQuery;
  const report = await getSalesReport(days);
  res.json({ success: true, data: report });
});

