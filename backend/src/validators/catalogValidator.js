import { z } from 'zod';
import mongoose from 'mongoose';

export const productListQuerySchema = z.object({
  q: z.string().trim().max(120).optional().default(''),
  category: z.string().trim().toLowerCase().max(80).optional().default(''),
  minPrice: z.coerce.number().min(0).optional(),
  maxPrice: z.coerce.number().min(0).optional(),
  inStock: z
    .enum(['true', 'false'])
    .optional()
    .transform((val) => (val === undefined ? undefined : val === 'true')),
  featured: z
    .enum(['true', 'false'])
    .optional()
    .transform((val) => (val === undefined ? undefined : val === 'true')),
  sort: z
    .enum(['featured', 'price-asc', 'price-desc', 'rating-desc'])
    .optional()
    .default('featured'),
  page: z.coerce.number().int().min(1).optional().default(1),
  limit: z.coerce.number().int().min(1).max(50).optional().default(24),
});

export const slugParamSchema = z.object({
  slug: z
    .string()
    .trim()
    .min(1)
    .max(120)
    .regex(/^[a-z0-9-]+$/, 'Slug may only contain lowercase letters, numbers, and hyphens'),
});

export const productIdParamSchema = z.object({
  productId: z
    .string()
    .trim()
    .refine((val) => mongoose.Types.ObjectId.isValid(val), 'Invalid product ID format'),
});

export const createReviewSchema = z.object({
  rating: z.coerce.number().int().min(1, 'Rating must be between 1 and 5').max(5),
  title: z.string().trim().max(120).optional().default(''),
  comment: z
    .string()
    .trim()
    .min(5, 'Please write at least 5 characters in your review')
    .max(1000),
});

