import { apiFetch } from './api';
import type { OrderRecord, OrderStatus, PaymentStatus } from '../types';

export interface AdminAnalyticsData {
  metrics: {
    totalRevenue: number;
    paidOrders: number;
    totalOrders: number;
    totalCustomers: number;
    totalProducts: number;
  };
  statusBreakdown: Record<string, number>;
  lowStockProducts: {
    _id: string;
    name: string;
    slug: string;
    stock: number;
    price: number;
    categoryLabel: string;
  }[];
  recentOrders: {
    _id: string;
    orderNumber: string;
    totalAmount: number;
    orderStatus: OrderStatus;
    paymentStatus: PaymentStatus;
    createdAt: string;
    user?: { name: string; email: string };
  }[];
}

export interface AdminProductDto {
  _id: string;
  name: string;
  slug: string;
  subtitle: string;
  description: string;
  category: string;
  categorySlug: string;
  categoryLabel: string;
  price: number;
  compareAtPrice: number | null;
  stock: number;
  sku?: string;
  badge: string;
  image: string;
  gallery: string[];
  swatches: { name: string; hex: string }[];
  highlights: string[];
  isFeatured: boolean;
  isActive: boolean;
  isDemo: boolean;
}

export interface AdminCategoryDto {
  _id: string;
  name: string;
  slug: string;
  eyebrow: string;
  description: string;
  image: string;
  displayOrder: number;
  isActive: boolean;
  productCount: number;
}

export interface AdminCustomerDto {
  id: string;
  name: string;
  email: string;
  phone: string;
  isActive: boolean;
  addressCount: number;
  orderCount: number;
  totalSpent: number;
  lastLoginAt: string | null;
  createdAt: string;
}

export interface AdminCouponDto {
  _id: string;
  code: string;
  description: string;
  discountType: 'percentage' | 'flat';
  discountValue: number;
  minOrderAmount: number;
  maxDiscountAmount: number | null;
  usageLimit: number | null;
  usedCount: number;
  expiresAt: string;
  isActive: boolean;
}

export interface AdminSalesReportData {
  days: number;
  startDate: string;
  dailySeries: {
    date: string;
    revenue: number;
    orders: number;
    discounts: number;
  }[];
  topProducts: {
    slug: string;
    name: string;
    unitsSold: number;
    revenue: number;
  }[];
  paymentSummary: {
    paymentStatus: string;
    count: number;
    amount: number;
  }[];
}

export async function fetchAdminAnalyticsApi(): Promise<AdminAnalyticsData> {
  const res = await apiFetch<{ success: boolean; data: AdminAnalyticsData }>('/admin/analytics');
  return res.data;
}

export async function fetchAdminProductsApi(): Promise<AdminProductDto[]> {
  const res = await apiFetch<{ success: boolean; data: AdminProductDto[] }>('/admin/products');
  return res.data;
}

export async function createAdminProductApi(payload: {
  name: string;
  slug: string;
  subtitle?: string;
  description: string;
  categoryId: string;
  price: number;
  compareAtPrice?: number | null;
  stock: number;
  sku?: string;
  badge?: string;
  image: string;
  gallery?: string[];
  highlights?: string[];
  isFeatured?: boolean;
  isActive?: boolean;
  isDemo?: boolean;
}): Promise<AdminProductDto> {
  const res = await apiFetch<{ success: boolean; data: AdminProductDto }>('/admin/products', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return res.data;
}

export async function updateAdminProductApi(
  id: string,
  payload: Parameters<typeof createAdminProductApi>[0]
): Promise<AdminProductDto> {
  const res = await apiFetch<{ success: boolean; data: AdminProductDto }>(
    `/admin/products/${encodeURIComponent(id)}`,
    {
      method: 'PUT',
      body: JSON.stringify(payload),
    }
  );
  return res.data;
}

export async function updateAdminProductStockApi(
  id: string,
  stock: number
): Promise<AdminProductDto> {
  const res = await apiFetch<{ success: boolean; data: AdminProductDto }>(
    `/admin/products/${encodeURIComponent(id)}/stock`,
    {
      method: 'PATCH',
      body: JSON.stringify({ stock }),
    }
  );
  return res.data;
}

export async function deleteAdminProductApi(id: string): Promise<void> {
  await apiFetch<{ success: boolean }>(`/admin/products/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
}

export async function fetchUploadStatusApi(): Promise<{ configured: boolean }> {
  const res = await apiFetch<{ success: boolean; data: { configured: boolean } }>(
    '/admin/upload/status'
  );
  return res.data;
}

export async function uploadAdminImageApi(file: File): Promise<{ url: string }> {
  const formData = new FormData();
  formData.append('image', file);

  const apiBase = import.meta.env.VITE_API_BASE_URL || '/api';
  const response = await fetch(`${apiBase}/admin/upload/image`, {
    method: 'POST',
    credentials: 'include',
    body: formData,
  });

  const body = (await response.json()) as {
    success?: boolean;
    message?: string;
    data?: { url: string };
  };

  if (!response.ok || !body.data) {
    throw new Error(body.message || 'Image upload failed.');
  }

  return body.data;
}

export async function fetchAdminCategoriesApi(): Promise<AdminCategoryDto[]> {
  const res = await apiFetch<{ success: boolean; data: AdminCategoryDto[] }>('/admin/categories');
  return res.data;
}

export async function createAdminCategoryApi(payload: {
  name: string;
  slug: string;
  eyebrow?: string;
  description?: string;
  image?: string;
  displayOrder?: number;
  isActive?: boolean;
}): Promise<AdminCategoryDto> {
  const res = await apiFetch<{ success: boolean; data: AdminCategoryDto }>('/admin/categories', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return res.data;
}

export async function updateAdminCategoryApi(
  id: string,
  payload: Parameters<typeof createAdminCategoryApi>[0]
): Promise<AdminCategoryDto> {
  const res = await apiFetch<{ success: boolean; data: AdminCategoryDto }>(
    `/admin/categories/${encodeURIComponent(id)}`,
    {
      method: 'PUT',
      body: JSON.stringify(payload),
    }
  );
  return res.data;
}

export async function deleteAdminCategoryApi(id: string): Promise<void> {
  await apiFetch<{ success: boolean }>(`/admin/categories/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
}

export async function fetchAdminOrdersApi(params?: {
  status?: string;
  paymentStatus?: string;
  q?: string;
}): Promise<(OrderRecord & { user?: { name: string; email: string; phone?: string } })[]> {
  const search = new URLSearchParams();
  if (params?.status) search.set('status', params.status);
  if (params?.paymentStatus) search.set('paymentStatus', params.paymentStatus);
  if (params?.q?.trim()) search.set('q', params.q.trim());

  const qs = search.toString();
  const res = await apiFetch<{
    success: boolean;
    data: (OrderRecord & { user?: { name: string; email: string; phone?: string } })[];
  }>(qs ? `/admin/orders?${qs}` : '/admin/orders');
  return res.data;
}

export async function updateAdminOrderStatusApi(
  orderId: string,
  payload: { orderStatus: OrderStatus; trackingCode?: string | null; note?: string }
): Promise<OrderRecord> {
  const res = await apiFetch<{ success: boolean; data: OrderRecord }>(
    `/admin/orders/${encodeURIComponent(orderId)}/status`,
    {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }
  );
  return res.data;
}

export async function fetchAdminCustomersApi(): Promise<AdminCustomerDto[]> {
  const res = await apiFetch<{ success: boolean; data: AdminCustomerDto[] }>('/admin/customers');
  return res.data;
}

export async function updateAdminCustomerStatusApi(
  customerId: string,
  isActive: boolean
): Promise<void> {
  await apiFetch<{ success: boolean }>(`/admin/customers/${encodeURIComponent(customerId)}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ isActive }),
  });
}

export async function fetchAdminCouponsApi(): Promise<AdminCouponDto[]> {
  const res = await apiFetch<{ success: boolean; data: AdminCouponDto[] }>('/admin/coupons');
  return res.data;
}

export async function createAdminCouponApi(payload: {
  code: string;
  description?: string;
  discountType: 'percentage' | 'flat';
  discountValue: number;
  minOrderAmount?: number;
  maxDiscountAmount?: number | null;
  usageLimit?: number | null;
  expiresAt: string;
  isActive?: boolean;
}): Promise<AdminCouponDto> {
  const res = await apiFetch<{ success: boolean; data: AdminCouponDto }>('/admin/coupons', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return res.data;
}

export async function updateAdminCouponApi(
  id: string,
  payload: Parameters<typeof createAdminCouponApi>[0]
): Promise<AdminCouponDto> {
  const res = await apiFetch<{ success: boolean; data: AdminCouponDto }>(
    `/admin/coupons/${encodeURIComponent(id)}`,
    {
      method: 'PUT',
      body: JSON.stringify(payload),
    }
  );
  return res.data;
}

export async function deleteAdminCouponApi(id: string): Promise<void> {
  await apiFetch<{ success: boolean }>(`/admin/coupons/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
}

export async function fetchAdminSalesReportApi(days = 30): Promise<AdminSalesReportData> {
  const res = await apiFetch<{ success: boolean; data: AdminSalesReportData }>(
    `/admin/reports/sales?days=${days}`
  );
  return res.data;
}

