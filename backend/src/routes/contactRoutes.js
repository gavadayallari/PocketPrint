import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { z } from 'zod';
import { ContactMessage } from '../models/ContactMessage.js';
import { validateBody } from '../middleware/validateMiddleware.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const router = Router();

const contactLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many inquiries submitted. Please try again later.',
  },
});

const contactSchema = z.object({
  name: z.string().trim().min(2, 'Name is required').max(80),
  email: z.string().trim().email('Valid email address is required').toLowerCase(),
  subject: z.string().trim().min(3, 'Subject is required').max(140),
  message: z.string().trim().min(10, 'Message must be at least 10 characters').max(2000),
});

router.post(
  '/',
  contactLimiter,
  validateBody(contactSchema),
  asyncHandler(async (req, res) => {
    const saved = await ContactMessage.create(req.validatedBody);
    res.status(201).json({
      success: true,
      message: 'Your inquiry has been received.',
      data: {
        id: String(saved._id),
        createdAt: saved.createdAt,
      },
    });
  })
);

export default router;

