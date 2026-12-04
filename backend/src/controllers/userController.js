import { asyncHandler } from '../utils/asyncHandler.js';
import {
  addUserAddress,
  deleteUserAddress,
  sanitizeUser,
  updateUserAddress,
  updateUserPassword,
  updateUserProfile,
} from '../services/authService.js';

export const getProfile = asyncHandler(async (req, res) => {
  res.json({
    success: true,
    data: {
      user: sanitizeUser(req.user),
    },
  });
});

export const updateProfile = asyncHandler(async (req, res) => {
  const user = await updateUserProfile(req.user._id, req.validatedBody);
  res.json({
    success: true,
    message: 'Profile updated successfully.',
    data: { user },
  });
});

export const changePassword = asyncHandler(async (req, res) => {
  await updateUserPassword(req.user._id, req.validatedBody);
  res.json({
    success: true,
    message: 'Password updated successfully.',
  });
});

export const createAddress = asyncHandler(async (req, res) => {
  const user = await addUserAddress(req.user._id, req.validatedBody);
  res.status(201).json({
    success: true,
    message: 'Address saved.',
    data: { user },
  });
});

export const editAddress = asyncHandler(async (req, res) => {
  const { addressId } = req.validatedParams;
  const user = await updateUserAddress(req.user._id, addressId, req.validatedBody);
  res.json({
    success: true,
    message: 'Address updated.',
    data: { user },
  });
});

export const removeAddress = asyncHandler(async (req, res) => {
  const { addressId } = req.validatedParams;
  const user = await deleteUserAddress(req.user._id, addressId);
  res.json({
    success: true,
    message: 'Address removed.',
    data: { user },
  });
});

