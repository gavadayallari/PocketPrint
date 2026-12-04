import { apiFetch } from './api';
import type {
  CategoryItem,
  CategorySlug,
  Product,
  ProductPagination,
  ReviewItem,
  SortOption,
} from '../types';

interface ApiCategoryDto {
  _id: string;
  name: string;
  slug: CategorySlug;
  eyebrow?: string;
  description?: string;
  image?: string;
  isDemo?: boolean;
}

interface ApiProductDto {
  _id: string;
  slug: string;
  name: string;
  subtitle?: string;
  description: string;
  categorySlug: CategorySlug;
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

interface ApiReviewDto {
  _id: string;
  authorName: string;
  authorRole?: string;
  rating: number;
  title?: string;
  comment: string;
  isVerifiedPurchase?: boolean;
  isDemo?: boolean;
  createdAt?: string;
}

function mapCategory(dto: ApiCategoryDto): CategoryItem {
  return {
    id: dto._id,
    name: dto.name,
    slug: dto.slug,
    eyebrow: dto.eyebrow || 'Collection',
    description: dto.description || '',
    image: dto.image || '/images/hero-printer.jpg',
    isDemo: Boolean(dto.isDemo),
  };
}

function mapProduct(dto: ApiProductDto): Product {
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

function mapReview(dto: ApiReviewDto): ReviewItem {
  return {
    id: dto._id,
    authorName: dto.authorName,
    authorRole: dto.authorRole || 'Customer',
    rating: dto.rating,
    title: dto.title || '',
    comment: dto.comment,
    isVerifiedPurchase: Boolean(dto.isVerifiedPurchase),
    isDemo: Boolean(dto.isDemo),
    createdAt: dto.createdAt,
  };
}

export interface ProductQueryParams {
  q?: string;
  categories?: CategorySlug[];
  minPrice?: number;
  maxPrice?: number;
  inStock?: boolean;
  featured?: boolean;
  sort?: SortOption;
  page?: number;
  limit?: number;
}

export async function fetchCategories(): Promise<CategoryItem[]> {
  const response = await apiFetch<{ success: boolean; data: ApiCategoryDto[] }>('/categories');
  return response.data.map(mapCategory);
}

export async function fetchCategoryBySlug(slug: string): Promise<CategoryItem> {
  const response = await apiFetch<{ success: boolean; data: ApiCategoryDto }>(
    `/categories/${encodeURIComponent(slug)}`
  );
  return mapCategory(response.data);
}

export async function fetchProducts(params: ProductQueryParams = {}): Promise<{
  items: Product[];
  pagination: ProductPagination;
}> {
  const search = new URLSearchParams();

  if (params.q?.trim()) search.set('q', params.q.trim());
  if (params.categories && params.categories.length > 0) {
    search.set('category', params.categories.join(','));
  }
  if (params.minPrice !== undefined) search.set('minPrice', String(params.minPrice));
  if (params.maxPrice !== undefined) search.set('maxPrice', String(params.maxPrice));
  if (params.inStock !== undefined) search.set('inStock', String(params.inStock));
  if (params.featured !== undefined) search.set('featured', String(params.featured));
  if (params.sort) search.set('sort', params.sort);
  if (params.page) search.set('page', String(params.page));
  if (params.limit) search.set('limit', String(params.limit));

  const queryString = search.toString();
  const endpoint = queryString ? `/products?${queryString}` : '/products';

  const response = await apiFetch<{
    success: boolean;
    data: ApiProductDto[];
    pagination: ProductPagination;
  }>(endpoint);

  return {
    items: response.data.map(mapProduct),
    pagination: response.pagination,
  };
}

export async function fetchProductBySlug(slug: string): Promise<{
  product: Product;
  reviews: ReviewItem[];
  relatedProducts: Product[];
}> {
  const response = await apiFetch<{
    success: boolean;
    data: {
      product: ApiProductDto;
      reviews: ApiReviewDto[];
      relatedProducts: ApiProductDto[];
    };
  }>(`/products/${encodeURIComponent(slug)}`);

  return {
    product: mapProduct(response.data.product),
    reviews: response.data.reviews.map(mapReview),
    relatedProducts: response.data.relatedProducts.map(mapProduct),
  };
}

export async function submitProductReviewApi(
  productId: string,
  payload: { rating: number; title?: string; comment: string }
): Promise<ReviewItem> {
  const response = await apiFetch<{ success: boolean; data: ApiReviewDto }>(
    `/reviews/product/${encodeURIComponent(productId)}`,
    {
      method: 'POST',
      body: JSON.stringify(payload),
    }
  );
  return mapReview(response.data);
}

