import { z } from 'zod';
import mongoose from 'mongoose';

const objectIdSchema = z
  .string()
  .trim()
  .refine((val) => mongoose.Types.ObjectId.isValid(val), 'Invalid ID format');

export const adminIdParamSchema = z.object({
  id: objectIdSchema,
});

export const adminProductSchema = z.object({
  name: z.string().trim().min(2).max(120),
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .min(2)
    .max(120)
    .regex(/^[a-z0-9-]+$/, 'Slug may only contain lowercase letters, numbers, and hyphens'),
  subtitle: z.string().trim().max(160).optional().default(''),
  description: z.string().trim().min(10).max(2500),
  categoryId: objectIdSchema,
  price: z.coerce.number().min(0),
  compareAtPrice: z.coerce.number().min(0).nullable().optional().default(null),
  stock: z.coerce.number().int().min(0),
  sku: z.string().trim().toUpperCase().max(60).optional(),
  badge: z.string().trim().max(40).optional().default(''),
  image: z.string().trim().min(1, 'Primary image URL is required'),
  gallery: z.array(z.string().trim()).optional().default([]),
  swatches: z
    .array(
      z.object({
        name: z.string().trim().min(1).max(40),
        hex: z.string().trim().min(4).max(16),
      })
    )
    .optional()
    .default([]),
  highlights: z.array(z.string().trim()).optional().default([]),
  sampleSpecs: z
    .array(
      z.object({
        label: z.string().trim().min(1).max(80),
        value: z.string().trim().min(1).max(200),
      })
    )
    .optional()
    .default([]),
  inTheBox: z.array(z.string().trim()).optional().default([]),
  isFeatured: z.boolean().optional().default(false),
  isActive: z.boolean().optional().default(true),
  isDemo: z.boolean().optional().default(false),
});

export const adminStockUpdateSchema = z.object({
  stock: z.coerce.number().int().min(0).max(100000),
});

export const adminCategorySchema = z.object({
  name: z.string().trim().min(2).max(80),
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .min(2)
    .max(80)
    .regex(/^[a-z0-9-]+$/, 'Slug may only contain lowercase letters, numbers, and hyphens'),
  eyebrow: z.string().trim().max(60).optional().default('Collection'),
  description: z.string().trim().max(400).optional().default(''),
  image: z.string().trim().optional().default('/images/hero-printer.jpg'),
  displayOrder: z.coerce.number().int().min(0).optional().default(0),
  isActive: z.boolean().optional().default(true),
});

export const adminOrderQuerySchema = z.object({
  status: z
    .enum(['placed', 'confirmed', 'packed', 'shipped', 'delivered', 'cancelled'])
    .optional(),
  paymentStatus: z.enum(['pending', 'paid', 'failed', 'refunded']).optional(),
  q: z.string().trim().max(80).optional().default(''),
});

export const adminOrderStatusSchema = z.object({
  orderStatus: z.enum(['placed', 'confirmed', 'packed', 'shipped', 'delivered', 'cancelled']),
  trackingCode: z.string().trim().max(100).nullable().optional(),
  note: z.string().trim().max(240).optional().default(''),
});

export const adminCustomerStatusSchema = z.object({
  isActive: z.boolean(),
});

export const adminCouponSchema = z.object({
  code: z
    .string()
    .trim()
    .toUpperCase()
    .min(2)
    .max(32)
    .regex(/^[A-Z0-9_-]+$/, 'Coupon code may only contain uppercase letters, numbers, - and _'),
  description: z.string().trim().max(200).optional().default(''),
  discountType: z.enum(['percentage', 'flat']),
  discountValue: z.coerce.number().min(1),
  minOrderAmount: z.coerce.number().min(0).optional().default(0),
  maxDiscountAmount: z.coerce.number().min(0).nullable().optional().default(null),
  usageLimit: z.coerce.number().int().min(1).nullable().optional().default(null),
  expiresAt: z.coerce.date(),
  isActive: z.boolean().optional().default(true),
});

export const adminSalesReportQuerySchema = z.object({
  days: z.coerce.number().int().min(1).max(365).optional().default(30),
});

