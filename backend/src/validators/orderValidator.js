import { z } from 'zod';
import mongoose from 'mongoose';

export const shippingAddressPayloadSchema = z.object({
  addressId: z
    .string()
    .trim()
    .refine((val) => mongoose.Types.ObjectId.isValid(val), 'Invalid address ID format')
    .optional(),
  shippingAddress: z
    .object({
      fullName: z.string().trim().min(2, 'Full name is required').max(100),
      phone: z.string().trim().min(6, 'Phone number is required').max(20),
      line1: z.string().trim().min(4, 'Address line 1 is required').max(200),
      line2: z.string().trim().max(200).optional().default(''),
      city: z.string().trim().min(2, 'City is required').max(80),
      state: z.string().trim().min(2, 'State is required').max(80),
      postalCode: z.string().trim().min(4, 'Postal code is required').max(20),
      country: z.string().trim().min(2).max(80).optional().default('India'),
    })
    .optional(),
}).refine(
  (data) => Boolean(data.addressId || data.shippingAddress),
  'Please select a saved shipping address or provide a shipping address.'
);

export const verifyPaymentSchema = z.object({
  orderNumber: z.string().trim().min(4).max(40),
  razorpayOrderId: z.string().trim().min(4).max(100),
  razorpayPaymentId: z.string().trim().min(4).max(100),
  razorpaySignature: z.string().trim().min(10).max(200),
});

export const markPaymentFailedSchema = z.object({
  orderNumber: z.string().trim().min(4).max(40),
  reason: z.string().trim().max(240).optional().default('Payment cancelled or failed'),
});

export const orderNumberParamSchema = z.object({
  orderNumber: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^[A-Z0-9-]+$/, 'Invalid order number format'),
});

export const trackOrderQuerySchema = z.object({
  email: z.string().trim().email('Please provide a valid email address').toLowerCase().optional(),
});

