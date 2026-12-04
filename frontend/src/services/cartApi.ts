import { apiFetch } from './api';
import type { CartSummary, Product } from '../types';

interface ApiCartResponse {
  success: boolean;
  message?: string;
  data: CartSummary;
}

interface ApiProductDto {
  _id: string;
  slug: string;
  name: string;
  subtitle?: string;
  description: string;
  categorySlug: Product['category'];
  categoryLabel: string;
  price: number;
  compareAtPrice?: number | null;
  stock?: number;
  badge?: string;
  image: string;
  gallery?: string[];
  swatches?: { name: string; hex: string }[];
  highlights?: string[];
  sampleSpecs?: { label: string; value: string }[];
  inTheBox?: string[];
  inStock?: boolean;
  rating?: number;
  reviewCount?: number;
  isDemo?: boolean;
}

function mapWishlistProduct(dto: ApiProductDto): Product {
  return {
    id: dto._id,
    slug: dto.slug,
    name: dto.name,
    subtitle: dto.subtitle || '',
    description: dto.description,
    category: dto.categorySlug,
    categoryLabel: dto.categoryLabel,
    price: dto.price,
    compareAtPrice: dto.compareAtPrice ?? undefined,
    stock: dto.stock,
    badge: dto.badge || undefined,
    image: dto.image,
    gallery: dto.gallery && dto.gallery.length > 0 ? dto.gallery : [dto.image],
    swatches: dto.swatches ?? [],
    highlights: dto.highlights ?? [],
    sampleSpecs: dto.sampleSpecs ?? [],
    inTheBox: dto.inTheBox ?? [],
    inStock: dto.inStock ?? (typeof dto.stock === 'number' ? dto.stock > 0 : true),
    rating: dto.rating ?? 0,
    reviewCount: dto.reviewCount ?? 0,
    isDemo: Boolean(dto.isDemo),
  };
}

export async function fetchServerCartApi(): Promise<CartSummary> {
  const res = await apiFetch<ApiCartResponse>('/cart');
  return res.data;
}

export async function addServerCartItemApi(payload: {
  productId: string;
  quantity: number;
  selectedSwatch?: string;
}): Promise<CartSummary> {
  const res = await apiFetch<ApiCartResponse>('/cart/items', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return res.data;
}

export async function updateServerCartItemApi(
  itemId: string,
  quantity: number
): Promise<CartSummary> {
  const res = await apiFetch<ApiCartResponse>(`/cart/items/${encodeURIComponent(itemId)}`, {
    method: 'PATCH',
    body: JSON.stringify({ quantity }),
  });
  return res.data;
}

export async function removeServerCartItemApi(itemId: string): Promise<CartSummary> {
  const res = await apiFetch<ApiCartResponse>(`/cart/items/${encodeURIComponent(itemId)}`, {
    method: 'DELETE',
  });
  return res.data;
}

export async function clearServerCartApi(): Promise<CartSummary> {
  const res = await apiFetch<ApiCartResponse>('/cart', {
    method: 'DELETE',
  });
  return res.data;
}

export async function applyServerCouponApi(code: string): Promise<CartSummary> {
  const res = await apiFetch<ApiCartResponse>('/cart/coupon', {
    method: 'POST',
    body: JSON.stringify({ code }),
  });
  return res.data;
}

export async function removeServerCouponApi(): Promise<CartSummary> {
  const res = await apiFetch<ApiCartResponse>('/cart/coupon', {
    method: 'DELETE',
  });
  return res.data;
}

export async function syncGuestCartApi(
  items: { productId: string; quantity: number; selectedSwatch?: string }[]
): Promise<CartSummary> {
  const res = await apiFetch<ApiCartResponse>('/cart/sync', {
    method: 'POST',
    body: JSON.stringify({ items }),
  });
  return res.data;
}

export async function fetchServerWishlistApi(): Promise<Product[]> {
  const res = await apiFetch<{ success: boolean; data: { products: ApiProductDto[] } }>(
    '/wishlist'
  );
  return res.data.products.map(mapWishlistProduct);
}

export async function toggleServerWishlistApi(
  productId: string
): Promise<{ wishlisted: boolean; products: Product[] }> {
  const res = await apiFetch<{
    success: boolean;
    data: { wishlisted: boolean; products: ApiProductDto[] };
  }>('/wishlist/toggle', {
    method: 'POST',
    body: JSON.stringify({ productId }),
  });
  return {
    wishlisted: res.data.wishlisted,
    products: res.data.products.map(mapWishlistProduct),
  };
}

export async function removeServerWishlistItemApi(productId: string): Promise<Product[]> {
  const res = await apiFetch<{ success: boolean; data: { products: ApiProductDto[] } }>(
    `/wishlist/${encodeURIComponent(productId)}`,
    { method: 'DELETE' }
  );
  return res.data.products.map(mapWishlistProduct);
}

