import { Router } from 'express';
import multer from 'multer';
import {
  createCategory,
  createCoupon,
  createProduct,
  deleteCategory,
  deleteCoupon,
  deleteProduct,
  getAnalytics,
  getCategories,
  getCoupons,
  getCustomers,
  getOrders,
  getProducts,
  getReports,
  getUploadStatus,
  updateCategory,
  updateCoupon,
  updateCustomerStatus,
  updateOrderStatus,
  updateProduct,
  updateProductStock,
  uploadProductImage,
} from '../controllers/adminController.js';
import { authorizeRoles, protect } from '../middleware/authMiddleware.js';
import { ApiError } from '../middleware/errorMiddleware.js';
import {
  validateBody,
  validateParams,
  validateQuery,
} from '../middleware/validateMiddleware.js';
import {
  adminCategorySchema,
  adminCouponSchema,
  adminCustomerStatusSchema,
  adminIdParamSchema,
  adminOrderQuerySchema,
  adminOrderStatusSchema,
  adminProductSchema,
  adminSalesReportQuerySchema,
  adminStockUpdateSchema,
} from '../validators/adminValidator.js';

const router = Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024,
  },
  fileFilter(_req, file, cb) {
    if (!file.mimetype.startsWith('image/')) {
      return cb(new ApiError(400, 'Only image files are allowed.'));
    }
    return cb(null, true);
  },
});

// Strict RBAC guard on all /api/admin/* endpoints
router.use(protect, authorizeRoles('admin'));

// Analytics & Reports
router.get('/analytics', getAnalytics);
router.get('/reports/sales', validateQuery(adminSalesReportQuerySchema), getReports);

// Products & Inventory
router.get('/products', getProducts);
router.post('/products', validateBody(adminProductSchema), createProduct);
router.put(
  '/products/:id',
  validateParams(adminIdParamSchema),
  validateBody(adminProductSchema),
  updateProduct
);
router.patch(
  '/products/:id/stock',
  validateParams(adminIdParamSchema),
  validateBody(adminStockUpdateSchema),
  updateProductStock
);
router.delete('/products/:id', validateParams(adminIdParamSchema), deleteProduct);

// Image Upload (Cloudinary)
router.get('/upload/status', getUploadStatus);
router.post('/upload/image', upload.single('image'), uploadProductImage);

// Categories
router.get('/categories', getCategories);
router.post('/categories', validateBody(adminCategorySchema), createCategory);
router.put(
  '/categories/:id',
  validateParams(adminIdParamSchema),
  validateBody(adminCategorySchema),
  updateCategory
);
router.delete('/categories/:id', validateParams(adminIdParamSchema), deleteCategory);

// Orders
router.get('/orders', validateQuery(adminOrderQuerySchema), getOrders);
router.patch(
  '/orders/:id/status',
  validateParams(adminIdParamSchema),
  validateBody(adminOrderStatusSchema),
  updateOrderStatus
);

// Customers
router.get('/customers', getCustomers);
router.patch(
  '/customers/:id/status',
  validateParams(adminIdParamSchema),
  validateBody(adminCustomerStatusSchema),
  updateCustomerStatus
);

// Coupons
router.get('/coupons', getCoupons);
router.post('/coupons', validateBody(adminCouponSchema), createCoupon);
router.put(
  '/coupons/:id',
  validateParams(adminIdParamSchema),
  validateBody(adminCouponSchema),
  updateCoupon
);
router.delete('/coupons/:id', validateParams(adminIdParamSchema), deleteCoupon);

export default router;

