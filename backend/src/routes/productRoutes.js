import { Router } from 'express';
import { getProductBySlug, getProducts } from '../controllers/productController.js';
import { validateParams, validateQuery } from '../middleware/validateMiddleware.js';
import { productListQuerySchema, slugParamSchema } from '../validators/catalogValidator.js';

const router = Router();

router.get('/', validateQuery(productListQuerySchema), getProducts);
router.get('/:slug', validateParams(slugParamSchema), getProductBySlug);

export default router;

