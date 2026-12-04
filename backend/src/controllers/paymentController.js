import { asyncHandler } from '../utils/asyncHandler.js';
import { isRazorpayConfigured } from '../services/paymentService.js';
import {
  initiateRazorpayCheckout,
  markOrderPaymentFailed,
  verifyAndConfirmOrderPayment,
} from '../services/orderService.js';

export const getPaymentConfigStatus = asyncHandler(async (_req, res) => {
  res.json({
    success: true,
    data: {
      provider: 'razorpay',
      configured: isRazorpayConfigured(),
    },
  });
});

export const createPaymentOrder = asyncHandler(async (req, res) => {
  const data = await initiateRazorpayCheckout(req.user, req.validatedBody);
  res.status(201).json({
    success: true,
    message: 'Razorpay order created.',
    data,
  });
});

export const verifyPayment = asyncHandler(async (req, res) => {
  const order = await verifyAndConfirmOrderPayment(req.user._id, req.validatedBody);
  res.json({
    success: true,
    message: 'Payment verified and order confirmed.',
    data: { order },
  });
});

export const markPaymentFailed = asyncHandler(async (req, res) => {
  const order = await markOrderPaymentFailed(req.user._id, req.validatedBody);
  res.json({
    success: true,
    message: 'Order payment failure recorded.',
    data: { order },
  });
});

