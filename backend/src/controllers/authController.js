import { asyncHandler } from '../utils/asyncHandler.js';
import { clearAuthCookie, setAuthCookie } from '../utils/jwt.js';
import {
  authenticateUser,
  registerCustomer,
  sanitizeUser,
} from '../services/authService.js';

export const register = asyncHandler(async (req, res) => {
  const { user, token } = await registerCustomer(req.validatedBody);
  setAuthCookie(res, token);

  res.status(201).json({
    success: true,
    message: 'Account created successfully.',
    data: {
      user,
      token,
    },
  });
});

export const login = asyncHandler(async (req, res) => {
  const { user, token } = await authenticateUser(req.validatedBody);
  setAuthCookie(res, token);

  res.json({
    success: true,
    message: 'Signed in successfully.',
    data: {
      user,
      token,
    },
  });
});

export const logout = asyncHandler(async (_req, res) => {
  clearAuthCookie(res);
  res.json({
    success: true,
    message: 'Signed out successfully.',
  });
});

export const getCurrentUser = asyncHandler(async (req, res) => {
  res.json({
    success: true,
    data: {
      user: sanitizeUser(req.user),
    },
  });
});

