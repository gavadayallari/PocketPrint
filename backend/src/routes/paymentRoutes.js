import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import {
  createPaymentOrder,
  getPaymentConfigStatus,
  markPaymentFailed,
  verifyPayment,
} from '../controllers/paymentController.js';
import { protect } from '../middleware/authMiddleware.js';
import { validateBody } from '../middleware/validateMiddleware.js';
import {
  markPaymentFailedSchema,
  shippingAddressPayloadSchema,
  verifyPaymentSchema,
} from '../validators/orderValidator.js';

const router = Router();

const paymentLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many payment requests. Please wait a moment before trying again.',
  },
});

router.get('/status', getPaymentConfigStatus);

router.use(protect, paymentLimiter);

router.post('/create-order', validateBody(shippingAddressPayloadSchema), createPaymentOrder);
router.post('/verify', validateBody(verifyPaymentSchema), verifyPayment);
router.post('/mark-failed', validateBody(markPaymentFailedSchema), markPaymentFailed);

export default router;

