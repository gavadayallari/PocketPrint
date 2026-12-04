import { Router } from 'express';
import {
  deleteWishlistItem,
  getWishlist,
  toggleWishlist,
} from '../controllers/wishlistController.js';
import { protect } from '../middleware/authMiddleware.js';
import { validateBody, validateParams } from '../middleware/validateMiddleware.js';
import {
  productIdOnlyParamSchema,
  toggleWishlistSchema,
} from '../validators/cartValidator.js';

const router = Router();

router.use(protect);

router.get('/', getWishlist);
router.post('/toggle', validateBody(toggleWishlistSchema), toggleWishlist);
router.delete('/:productId', validateParams(productIdOnlyParamSchema), deleteWishlistItem);

export default router;

