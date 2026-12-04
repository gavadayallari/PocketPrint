import { Router } from 'express';
import { getProductReviews, postProductReview } from '../controllers/reviewController.js';
import { protect } from '../middleware/authMiddleware.js';
import { validateBody, validateParams } from '../middleware/validateMiddleware.js';
import { createReviewSchema, productIdParamSchema } from '../validators/catalogValidator.js';

const router = Router();

router.get('/product/:productId', validateParams(productIdParamSchema), getProductReviews);
router.post(
  '/product/:productId',
  protect,
  validateParams(productIdParamSchema),
  validateBody(createReviewSchema),
  postProductReview
);

export default router;
