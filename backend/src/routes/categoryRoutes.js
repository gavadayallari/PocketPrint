import { Router } from 'express';
import { getCategories, getCategoryBySlug } from '../controllers/categoryController.js';
import { validateParams } from '../middleware/validateMiddleware.js';
import { slugParamSchema } from '../validators/catalogValidator.js';

const router = Router();

router.get('/', getCategories);
router.get('/:slug', validateParams(slugParamSchema), getCategoryBySlug);

export default router;

