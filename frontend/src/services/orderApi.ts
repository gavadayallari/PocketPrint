import { apiFetch } from './api';
import type {
  OrderRecord,
  OrderTrackingInfo,
  RazorpayOrderInitResponse,
} from '../types';

export async function getPaymentStatusApi(): Promise<{
  provider: string;
  configured: boolean;
}> {
  const res = await apiFetch<{
    success: boolean;
    data: { provider: string; configured: boolean };
  }>('/payments/status');
  return res.data;
}

export async function createRazorpayOrderApi(payload: {
  addressId?: string;
  shippingAddress?: {
    fullName: string;
    phone: string;
    line1: string;
    line2?: string;
    city: string;
    state: string;
    postalCode: string;
    country?: string;
  };
}): Promise<RazorpayOrderInitResponse> {
  const res = await apiFetch<{ success: boolean; data: RazorpayOrderInitResponse }>(
    '/payments/create-order',
    {
      method: 'POST',
      body: JSON.stringify(payload),
    }
  );
  return res.data;
}

export async function verifyRazorpayPaymentApi(payload: {
  orderNumber: string;
  razorpayOrderId: string;
  razorpayPaymentId: string;
  razorpaySignature: string;
}): Promise<OrderRecord> {
  const res = await apiFetch<{ success: boolean; data: { order: OrderRecord } }>(
    '/payments/verify',
    {
      method: 'POST',
      body: JSON.stringify(payload),
    }
  );
  return res.data.order;
}

export async function markPaymentFailedApi(payload: {
  orderNumber: string;
  reason?: string;
}): Promise<void> {
  await apiFetch<{ success: boolean }>('/payments/mark-failed', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function fetchMyOrdersApi(): Promise<OrderRecord[]> {
  const res = await apiFetch<{ success: boolean; data: OrderRecord[] }>('/orders/my-orders');
  return res.data;
}

export async function fetchOrderByNumberApi(orderNumber: string): Promise<OrderRecord> {
  const res = await apiFetch<{ success: boolean; data: OrderRecord }>(
    `/orders/${encodeURIComponent(orderNumber)}`
  );
  return res.data;
}

export async function trackOrderApi(
  orderNumber: string,
  email?: string
): Promise<OrderTrackingInfo> {
  const query = email?.trim() ? `?email=${encodeURIComponent(email.trim())}` : '';
  const res = await apiFetch<{ success: boolean; data: OrderTrackingInfo }>(
    `/orders/track/${encodeURIComponent(orderNumber.trim().toUpperCase())}${query}`
  );
  return res.data;
}

export async function cancelOrderApi(orderNumber: string): Promise<OrderRecord> {
  const res = await apiFetch<{ success: boolean; data: OrderRecord }>(
    `/orders/${encodeURIComponent(orderNumber)}/cancel`,
    { method: 'PATCH' }
  );
  return res.data;
}

