import { z } from 'zod';
import mongoose from 'mongoose';

export const registerSchema = z.object({
  name: z.string().trim().min(2, 'Full name must be at least 2 characters').max(80),
  email: z.string().trim().email('Please provide a valid email address').toLowerCase(),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .max(128, 'Password cannot exceed 128 characters'),
  phone: z
    .string()
    .trim()
    .max(20, 'Phone number is too long')
    .optional()
    .default(''),
});

export const loginSchema = z.object({
  email: z.string().trim().email('Please provide a valid email address').toLowerCase(),
  password: z.string().min(1, 'Password is required'),
});

export const updateProfileSchema = z.object({
  name: z.string().trim().min(2, 'Full name must be at least 2 characters').max(80),
  phone: z.string().trim().max(20, 'Phone number is too long').optional().default(''),
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Current password is required'),
  newPassword: z
    .string()
    .min(8, 'New password must be at least 8 characters')
    .max(128, 'New password cannot exceed 128 characters'),
});

export const addressSchema = z.object({
  label: z.string().trim().min(1).max(40).optional().default('Home'),
  fullName: z.string().trim().min(2, 'Recipient name is required').max(100),
  phone: z.string().trim().min(6, 'Phone number is required').max(20),
  line1: z.string().trim().min(4, 'Address line 1 is required').max(200),
  line2: z.string().trim().max(200).optional().default(''),
  city: z.string().trim().min(2, 'City is required').max(80),
  state: z.string().trim().min(2, 'State is required').max(80),
  postalCode: z.string().trim().min(4, 'Postal code is required').max(20),
  country: z.string().trim().min(2).max(80).optional().default('India'),
  isDefault: z.boolean().optional().default(false),
});

export const addressIdParamSchema = z.object({
  addressId: z
    .string()
    .trim()
    .refine((val) => mongoose.Types.ObjectId.isValid(val), 'Invalid address ID format'),
});

