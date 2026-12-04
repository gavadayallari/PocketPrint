import { z } from 'zod';
import mongoose from 'mongoose';

const objectIdString = z
  .string()
  .trim()
  .refine((val) => mongoose.Types.ObjectId.isValid(val), 'Invalid ID format');

export const addCartItemSchema = z.object({
  productId: objectIdString,
  quantity: z.coerce.number().int().min(1).max(20).optional().default(1),
  selectedSwatch: z.string().trim().max(40).optional().default(''),
});

export const updateCartItemSchema = z.object({
  quantity: z.coerce.number().int().min(0).max(20),
});

export const itemIdParamSchema = z.object({
  itemId: objectIdString,
});

export const productIdOnlyParamSchema = z.object({
  productId: objectIdString,
});

export const applyCouponSchema = z.object({
  code: z
    .string()
    .trim()
    .min(2, 'Please enter a coupon code')
    .max(32, 'Coupon code is too long')
    .toUpperCase(),
});

export const syncCartSchema = z.object({
  items: z
    .array(
      z.object({
        productId: objectIdString,
        quantity: z.coerce.number().int().min(1).max(20),
        selectedSwatch: z.string().trim().max(40).optional().default(''),
      })
    )
    .max(50),
});

export const toggleWishlistSchema = z.object({
  productId: objectIdString,
});

