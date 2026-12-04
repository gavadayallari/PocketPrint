import { Router } from 'express';
import {
  cancelOrder,
  getMyOrders,
  getOrderDetails,
  trackOrder,
} from '../controllers/orderController.js';
import { protect } from '../middleware/authMiddleware.js';
import { validateParams, validateQuery } from '../middleware/validateMiddleware.js';
import { orderNumberParamSchema, trackOrderQuerySchema } from '../validators/orderValidator.js';
import { AUTH_COOKIE_NAME, verifyAuthToken } from '../utils/jwt.js';
import { User } from '../models/User.js';

const router = Router();

async function attachOptionalUser(req, _res, next) {
  try {
    const authHeader = req.headers.authorization;
    const token =
      authHeader && authHeader.startsWith('Bearer ')
        ? authHeader.slice(7).trim()
        : req.cookies?.[AUTH_COOKIE_NAME];

    if (token) {
      const payload = verifyAuthToken(token);
      const user = await User.findById(payload.sub);
      if (user && user.isActive) {
        req.user = user;
      }
    }
  } catch {
    // Optional auth ignores expired/invalid tokens on public tracking endpoint
  }
  next();
}

router.get(
  '/track/:orderNumber',
  attachOptionalUser,
  validateParams(orderNumberParamSchema),
  validateQuery(trackOrderQuerySchema),
  trackOrder
);

router.use(protect);

router.get('/my-orders', getMyOrders);
router.get('/:orderNumber', validateParams(orderNumberParamSchema), getOrderDetails);
router.patch('/:orderNumber/cancel', validateParams(orderNumberParamSchema), cancelOrder);

export default router;

