export interface HealthResponse {
  status: 'ok' | 'degraded';
  service: string;
  environment: string;
  database: string;
  timestamp: string;
}

export type CategorySlug =
  | 'portable-thermal-printers'
  | 'mini-bluetooth-printers'
  | 'label-printers'
  | 'thermal-paper-rolls'
  | 'printer-accessories';

export type SortOption = 'featured' | 'price-asc' | 'price-desc' | 'rating-desc';

export interface CategoryItem {
  id: string;
  name: string;
  slug: CategorySlug;
  eyebrow: string;
  description: string;
  image: string;
  isDemo: boolean;
}

export interface ProductSwatch {
  name: string;
  hex: string;
}

export interface ProductSpecRow {
  label: string;
  value: string;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  subtitle: string;
  description: string;
  category: CategorySlug;
  categoryLabel: string;
  /** Sample storefront price in INR for UI layout demonstration only */
  price: number;
  compareAtPrice?: number;
  stock?: number;
  badge?: string;
  image: string;
  gallery: string[];
  swatches?: ProductSwatch[];
  highlights: string[];
  sampleSpecs: ProductSpecRow[];
  inTheBox: string[];
  inStock: boolean;
  rating: number;
  reviewCount: number;
  isDemo: boolean;
}

export interface ReviewItem {
  id: string;
  authorName: string;
  authorRole: string;
  rating: number;
  title: string;
  comment: string;
  isVerifiedPurchase: boolean;
  isDemo: boolean;
  createdAt?: string;
}

export interface ProductPagination {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface DemoStoryCard {
  id: string;
  title: string;
  category: string;
  summary: string;
  image: string;
}

export interface DemoTestimonial {
  id: string;
  author: string;
  role: string;
  quote: string;
  productName: string;
  isDemo: boolean;
}

export interface DemoBagItem {
  productId: string;
  quantity: number;
  selectedSwatch?: string;
  product?: Product;
}

export interface ServerCartItem {
  id: string;
  productId: string;
  slug: string;
  name: string;
  subtitle: string;
  image: string;
  unitPrice: number;
  compareAtPrice?: number;
  quantity: number;
  selectedSwatch: string;
  lineTotal: number;
  stock: number;
  inStock: boolean;
  canFulfill: boolean;
  isDemo: boolean;
}

export interface AppliedCoupon {
  code: string;
  description: string;
  discountType: 'percentage' | 'flat';
  discountValue: number;
  minOrderAmount: number;
  maxDiscountAmount: number | null;
}

export interface CartSummary {
  items: ServerCartItem[];
  itemCount: number;
  subtotal: number;
  discountAmount: number;
  shippingFee: number;
  totalAmount: number;
  freeShippingThreshold: number;
  amountForFreeShipping: number;
  shippingPolicyNote: string;
  appliedCoupon: AppliedCoupon | null;
  couponMessage: string | null;
  stockWarnings: string[];
  hasStockIssues: boolean;
}

export type UserRole = 'customer' | 'admin';

export interface UserAddress {
  _id: string;
  label: string;
  fullName: string;
  phone: string;
  line1: string;
  line2?: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  isDefault: boolean;
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: UserRole;
  addresses: UserAddress[];
  isActive: boolean;
  lastLoginAt?: string | null;
  createdAt?: string;
}

export interface AddressInput {
  label: string;
  fullName: string;
  phone: string;
  line1: string;
  line2?: string;
  city: string;
  state: string;
  postalCode: string;
  country?: string;
  isDefault?: boolean;
}

export type OrderStatus =
  | 'placed'
  | 'confirmed'
  | 'packed'
  | 'shipped'
  | 'delivered'
  | 'cancelled';

export type PaymentStatus = 'pending' | 'paid' | 'failed' | 'refunded';

export interface OrderItem {
  product: string;
  name: string;
  slug: string;
  image: string;
  unitPrice: number;
  quantity: number;
  selectedSwatch: string;
  lineTotal: number;
}

export interface OrderStatusEvent {
  status: OrderStatus;
  note: string;
  updatedAt: string;
}

export interface OrderRecord {
  _id: string;
  orderNumber: string;
  items: OrderItem[];
  shippingAddress: {
    fullName: string;
    phone: string;
    line1: string;
    line2?: string;
    city: string;
    state: string;
    postalCode: string;
    country: string;
  };
  subtotal: number;
  discountAmount: number;
  shippingFee: number;
  totalAmount: number;
  couponCode: string | null;
  paymentProvider: 'razorpay';
  paymentStatus: PaymentStatus;
  razorpayOrderId: string | null;
  razorpayPaymentId: string | null;
  orderStatus: OrderStatus;
  trackingCode: string | null;
  statusHistory: OrderStatusEvent[];
  createdAt: string;
  updatedAt: string;
}

export interface OrderTrackingInfo {
  orderNumber: string;
  orderStatus: OrderStatus;
  paymentStatus: PaymentStatus;
  trackingCode: string | null;
  createdAt: string;
  updatedAt: string;
  totalAmount: number;
  destination: {
    city?: string;
    state?: string;
    country?: string;
  };
  items: {
    name: string;
    slug: string;
    image: string;
    quantity: number;
    selectedSwatch: string;
    lineTotal: number;
  }[];
  statusHistory: OrderStatusEvent[];
}

export interface RazorpayOrderInitResponse {
  orderNumber: string;
  razorpayOrderId: string;
  amount: number;
  currency: string;
  keyId: string;
  totalAmount: number;
  customer: {
    name: string;
    email: string;
    phone: string;
  };
}

