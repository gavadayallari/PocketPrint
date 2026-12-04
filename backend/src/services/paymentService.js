import crypto from 'crypto';
import Razorpay from 'razorpay';
import { env } from '../config/env.js';
import { ApiError } from '../middleware/errorMiddleware.js';

const PLACEHOLDER_KEYS = new Set([
  '',
  'rzp_test_your_key_id',
  'your_razorpay_key_secret',
]);

export function isRazorpayConfigured() {
  return (
    !PLACEHOLDER_KEYS.has(env.razorpayKeyId.trim()) &&
    !PLACEHOLDER_KEYS.has(env.razorpayKeySecret.trim())
  );
}

function getRazorpayClient() {
  if (!isRazorpayConfigured()) {
    throw new ApiError(
      503,
      'Razorpay payment gateway is not configured on the server. Add RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET to backend/.env.'
    );
  }

  return new Razorpay({
    key_id: env.razorpayKeyId,
    key_secret: env.razorpayKeySecret,
  });
}

export async function createRazorpayGatewayOrder({ amountInRupees, receipt, notes }) {
  const client = getRazorpayClient();
  const amountInPaise = Math.round(amountInRupees * 100);

  if (amountInPaise <= 0) {
    throw new ApiError(400, 'Order payable amount must be greater than zero.');
  }

  const rzpOrder = await client.orders.create({
    amount: amountInPaise,
    currency: 'INR',
    receipt,
    notes,
  });

  return {
    razorpayOrderId: rzpOrder.id,
    amount: rzpOrder.amount,
    currency: rzpOrder.currency,
    keyId: env.razorpayKeyId,
  };
}

export function verifyRazorpaySignature({
  razorpayOrderId,
  razorpayPaymentId,
  razorpaySignature,
}) {
  if (!env.razorpayKeySecret || PLACEHOLDER_KEYS.has(env.razorpayKeySecret.trim())) {
    throw new ApiError(
      503,
      'Razorpay secret key is not configured on the server for payment verification.'
    );
  }

  const payload = `${razorpayOrderId}|${razorpayPaymentId}`;
  const expectedHex = crypto
    .createHmac('sha256', env.razorpayKeySecret)
    .update(payload)
    .digest('hex');

  const expectedBuffer = Buffer.from(expectedHex, 'utf8');
  const receivedBuffer = Buffer.from(razorpaySignature.trim(), 'utf8');

  if (expectedBuffer.length !== receivedBuffer.length) {
    return false;
  }

  return crypto.timingSafeEqual(expectedBuffer, receivedBuffer);
}

