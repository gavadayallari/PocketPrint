import { Router } from 'express';
import {
  changePassword,
  createAddress,
  editAddress,
  getProfile,
  removeAddress,
  updateProfile,
} from '../controllers/userController.js';
import { protect } from '../middleware/authMiddleware.js';
import { validateBody, validateParams } from '../middleware/validateMiddleware.js';
import {
  addressIdParamSchema,
  addressSchema,
  changePasswordSchema,
  updateProfileSchema,
} from '../validators/authValidator.js';

const router = Router();

router.use(protect);

router.get('/profile', getProfile);
router.patch('/profile', validateBody(updateProfileSchema), updateProfile);
router.patch('/password', validateBody(changePasswordSchema), changePassword);

router.post('/addresses', validateBody(addressSchema), createAddress);
router.patch(
  '/addresses/:addressId',
  validateParams(addressIdParamSchema),
  validateBody(addressSchema),
  editAddress
);
router.delete(
  '/addresses/:addressId',
  validateParams(addressIdParamSchema),
  removeAddress
);

export default router;

