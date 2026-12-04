import { Router } from 'express';
import {
  addCartItem,
  applyCoupon,
  clearCart,
  deleteCartItem,
  getCart,
  removeCoupon,
  syncCart,
  updateCartItem,
} from '../controllers/cartController.js';
import { protect } from '../middleware/authMiddleware.js';
import { validateBody, validateParams } from '../middleware/validateMiddleware.js';
import {
  addCartItemSchema,
  applyCouponSchema,
  itemIdParamSchema,
  syncCartSchema,
  updateCartItemSchema,
} from '../validators/cartValidator.js';

const router = Router();

router.use(protect);

router.get('/', getCart);
router.delete('/', clearCart);

router.post('/sync', validateBody(syncCartSchema), syncCart);
router.post('/items', validateBody(addCartItemSchema), addCartItem);
router.patch(
  '/items/:itemId',
  validateParams(itemIdParamSchema),
  validateBody(updateCartItemSchema),
  updateCartItem
);
router.delete('/items/:itemId', validateParams(itemIdParamSchema), deleteCartItem);

router.post('/coupon', validateBody(applyCouponSchema), applyCoupon);
router.delete('/coupon', removeCoupon);

export default router;

