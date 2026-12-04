import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import {
  addServerCartItemApi,
  applyServerCouponApi,
  clearServerCartApi,
  fetchServerCartApi,
  fetchServerWishlistApi,
  removeServerCartItemApi,
  removeServerCouponApi,
  syncGuestCartApi,
  toggleServerWishlistApi,
  updateServerCartItemApi,
} from '../services/cartApi';
import type { CartSummary, DemoBagItem, Product, ServerCartItem } from '../types';
import { useAuth } from './AuthContext';

const DEMO_FREE_SHIPPING_THRESHOLD = 1499;
const DEMO_FLAT_SHIPPING_FEE = 99;
const DEMO_SHIPPING_NOTE =
  'Demo shipping estimate (free above ₹1,499, else ₹99) — verified server-side on sign-in & checkout.';

interface StorePreviewContextValue {
  bagItems: DemoBagItem[];
  wishlistIds: string[];
  wishlistProducts: Product[];
  cartSummary: CartSummary;
  bagCount: number;
  wishlistCount: number;
  cartLoading: boolean;
  cartMutating: boolean;
  cartError: string | null;
  isGuestMode: boolean;
  addToBag: (product: Product, quantity?: number, selectedSwatch?: string) => Promise<void>;
  updateItemQuantity: (itemId: string, quantity: number) => Promise<void>;
  removeItem: (itemId: string) => Promise<void>;
  clearCart: () => Promise<void>;
  applyCoupon: (code: string) => Promise<void>;
  removeCoupon: () => Promise<void>;
  toggleWishlist: (productId: string) => Promise<void>;
  refreshCart: () => Promise<void>;
  isInBag: (productId: string) => boolean;
  isWishlisted: (productId: string) => boolean;
}

const StorePreviewContext = createContext<StorePreviewContextValue | null>(null);

const STORAGE_KEY_BAG = 'pocketprint_demo_bag_v1';
const STORAGE_KEY_WISHLIST = 'pocketprint_demo_wishlist_v1';

const EMPTY_CART_SUMMARY: CartSummary = {
  items: [],
  itemCount: 0,
  subtotal: 0,
  discountAmount: 0,
  shippingFee: 0,
  totalAmount: 0,
  freeShippingThreshold: DEMO_FREE_SHIPPING_THRESHOLD,
  amountForFreeShipping: DEMO_FREE_SHIPPING_THRESHOLD,
  shippingPolicyNote: DEMO_SHIPPING_NOTE,
  appliedCoupon: null,
  couponMessage: null,
  stockWarnings: [],
  hasStockIssues: false,
};

function readStoredJson<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function buildGuestCartSummary(guestItems: DemoBagItem[]): CartSummary {
  const mappedItems: ServerCartItem[] = guestItems
    .filter((entry) => Boolean(entry.product))
    .map((entry) => {
      const prod = entry.product!;
      const unitPrice = prod.price;
      const lineTotal = unitPrice * entry.quantity;
      const swatch = entry.selectedSwatch || '';
      return {
        id: `${prod.id}::${swatch}`,
        productId: prod.id,
        slug: prod.slug,
        name: prod.name,
        subtitle: prod.subtitle,
        image: prod.image,
        unitPrice,
        compareAtPrice: prod.compareAtPrice,
        quantity: entry.quantity,
        selectedSwatch: swatch,
        lineTotal,
        stock: prod.stock ?? (prod.inStock ? 10 : 0),
        inStock: prod.inStock,
        canFulfill: prod.inStock,
        isDemo: prod.isDemo,
      };
    });

  const subtotal = mappedItems.reduce((sum, item) => sum + item.lineTotal, 0);
  const shippingFee =
    subtotal <= 0 ? 0 : subtotal >= DEMO_FREE_SHIPPING_THRESHOLD ? 0 : DEMO_FLAT_SHIPPING_FEE;
  const totalAmount = subtotal + shippingFee;

  return {
    items: mappedItems,
    itemCount: mappedItems.reduce((sum, item) => sum + item.quantity, 0),
    subtotal,
    discountAmount: 0,
    shippingFee,
    totalAmount,
    freeShippingThreshold: DEMO_FREE_SHIPPING_THRESHOLD,
    amountForFreeShipping: Math.max(0, DEMO_FREE_SHIPPING_THRESHOLD - subtotal),
    shippingPolicyNote: DEMO_SHIPPING_NOTE,
    appliedCoupon: null,
    couponMessage: null,
    stockWarnings: [],
    hasStockIssues: false,
  };
}

export function StorePreviewProvider({ children }: { children: ReactNode }) {
  const { isAuthenticated, isLoading: authLoading } = useAuth();

  const [guestBagItems, setGuestBagItems] = useState<DemoBagItem[]>(() =>
    readStoredJson<DemoBagItem[]>(STORAGE_KEY_BAG, [])
  );
  const [guestWishlistIds, setGuestWishlistIds] = useState<string[]>(() =>
    readStoredJson<string[]>(STORAGE_KEY_WISHLIST, [])
  );

  const [serverCart, setServerCart] = useState<CartSummary>(EMPTY_CART_SUMMARY);
  const [serverWishlist, setServerWishlist] = useState<Product[]>([]);
  const [cartLoading, setCartLoading] = useState<boolean>(false);
  const [cartMutating, setCartMutating] = useState<boolean>(false);
  const [cartError, setCartError] = useState<string | null>(null);

  // Persist guest fallback state when unauthenticated
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY_BAG, JSON.stringify(guestBagItems));
    } catch {
      // Ignore storage quota issues
    }
  }, [guestBagItems]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY_WISHLIST, JSON.stringify(guestWishlistIds));
    } catch {
      // Ignore storage quota issues
    }
  }, [guestWishlistIds]);

  const refreshCart = useCallback(async () => {
    if (!isAuthenticated) return;
    try {
      setCartLoading(true);
      setCartError(null);
      const [cartData, wishlistData] = await Promise.all([
        fetchServerCartApi(),
        fetchServerWishlistApi(),
      ]);
      setServerCart(cartData);
      setServerWishlist(wishlistData);
    } catch (err) {
      setCartError(err instanceof Error ? err.message : 'Unable to load shopping bag.');
    } finally {
      setCartLoading(false);
    }
  }, [isAuthenticated]);

  // Sync guest bag into MongoDB upon authentication
  useEffect(() => {
    if (authLoading) return;

    if (!isAuthenticated) {
      setServerCart(EMPTY_CART_SUMMARY);
      setServerWishlist([]);
      return;
    }

    let active = true;
    async function hydrateAuthenticatedStore() {
      try {
        setCartLoading(true);
        setCartError(null);

        const storedGuest = readStoredJson<DemoBagItem[]>(STORAGE_KEY_BAG, []);
        const validGuestSync = storedGuest
          .filter((item) => Boolean(item.productId) && item.quantity > 0)
          .map((item) => ({
            productId: item.productId,
            quantity: item.quantity,
            selectedSwatch: item.selectedSwatch || '',
          }));

        const [syncedCart, wishlistProducts] = await Promise.all([
          validGuestSync.length > 0 ? syncGuestCartApi(validGuestSync) : fetchServerCartApi(),
          fetchServerWishlistApi(),
        ]);

        if (!active) return;
        setServerCart(syncedCart);
        setServerWishlist(wishlistProducts);
        if (validGuestSync.length > 0) {
          setGuestBagItems([]);
        }
      } catch (err) {
        if (active) {
          setCartError(err instanceof Error ? err.message : 'Unable to sync shopping bag.');
        }
      } finally {
        if (active) setCartLoading(false);
      }
    }

    hydrateAuthenticatedStore();
    return () => {
      active = false;
    };
  }, [isAuthenticated, authLoading]);

  const addToBag = useCallback(
    async (product: Product, quantity = 1, selectedSwatch?: string) => {
      setCartError(null);
      if (!isAuthenticated) {
        setGuestBagItems((prev) => {
          const swatch = selectedSwatch || '';
          const idx = prev.findIndex(
            (item) => item.productId === product.id && (item.selectedSwatch || '') === swatch
          );
          if (idx >= 0) {
            return prev.map((item, i) =>
              i === idx ? { ...item, quantity: Math.min(20, item.quantity + quantity), product } : item
            );
          }
          return [...prev, { productId: product.id, quantity, selectedSwatch: swatch, product }];
        });
        return;
      }

      try {
        setCartMutating(true);
        const updated = await addServerCartItemApi({
          productId: product.id,
          quantity,
          selectedSwatch: selectedSwatch || '',
        });
        setServerCart(updated);
      } catch (err) {
        setCartError(err instanceof Error ? err.message : 'Unable to add item to bag.');
        throw err;
      } finally {
        setCartMutating(false);
      }
    },
    [isAuthenticated]
  );

  const updateItemQuantity = useCallback(
    async (itemId: string, quantity: number) => {
      setCartError(null);
      if (!isAuthenticated) {
        setGuestBagItems((prev) => {
          if (quantity <= 0) {
            return prev.filter(
              (item) => `${item.productId}::${item.selectedSwatch || ''}` !== itemId
            );
          }
          return prev.map((item) =>
            `${item.productId}::${item.selectedSwatch || ''}` === itemId
              ? { ...item, quantity: Math.min(20, quantity) }
              : item
          );
        });
        return;
      }

      try {
        setCartMutating(true);
        const updated = await updateServerCartItemApi(itemId, quantity);
        setServerCart(updated);
      } catch (err) {
        setCartError(err instanceof Error ? err.message : 'Unable to update quantity.');
      } finally {
        setCartMutating(false);
      }
    },
    [isAuthenticated]
  );

  const removeItem = useCallback(
    async (itemId: string) => {
      setCartError(null);
      if (!isAuthenticated) {
        setGuestBagItems((prev) =>
          prev.filter((item) => `${item.productId}::${item.selectedSwatch || ''}` !== itemId)
        );
        return;
      }

      try {
        setCartMutating(true);
        const updated = await removeServerCartItemApi(itemId);
        setServerCart(updated);
      } catch (err) {
        setCartError(err instanceof Error ? err.message : 'Unable to remove item.');
      } finally {
        setCartMutating(false);
      }
    },
    [isAuthenticated]
  );

  const clearCart = useCallback(async () => {
    setCartError(null);
    if (!isAuthenticated) {
      setGuestBagItems([]);
      return;
    }

    try {
      setCartMutating(true);
      const updated = await clearServerCartApi();
      setServerCart(updated);
    } catch (err) {
      setCartError(err instanceof Error ? err.message : 'Unable to clear bag.');
    } finally {
      setCartMutating(false);
    }
  }, [isAuthenticated]);

  const applyCoupon = useCallback(
    async (code: string) => {
      setCartError(null);
      if (!isAuthenticated) {
        throw new Error('Please sign in to validate and apply coupon codes.');
      }

      try {
        setCartMutating(true);
        const updated = await applyServerCouponApi(code);
        setServerCart(updated);
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Unable to apply coupon.';
        setCartError(msg);
        throw new Error(msg);
      } finally {
        setCartMutating(false);
      }
    },
    [isAuthenticated]
  );

  const removeCoupon = useCallback(async () => {
    setCartError(null);
    if (!isAuthenticated) return;

    try {
      setCartMutating(true);
      const updated = await removeServerCouponApi();
      setServerCart(updated);
    } catch (err) {
      setCartError(err instanceof Error ? err.message : 'Unable to remove coupon.');
    } finally {
      setCartMutating(false);
    }
  }, [isAuthenticated]);

  const toggleWishlist = useCallback(
    async (productId: string) => {
      if (!isAuthenticated) {
        setGuestWishlistIds((prev) =>
          prev.includes(productId) ? prev.filter((id) => id !== productId) : [...prev, productId]
        );
        return;
      }

      try {
        const res = await toggleServerWishlistApi(productId);
        setServerWishlist(res.products);
      } catch (err) {
        setCartError(err instanceof Error ? err.message : 'Unable to update wishlist.');
      }
    },
    [isAuthenticated]
  );

  const activeCartSummary = useMemo(
    () => (isAuthenticated ? serverCart : buildGuestCartSummary(guestBagItems)),
    [isAuthenticated, serverCart, guestBagItems]
  );

  const activeWishlistIds = useMemo(
    () => (isAuthenticated ? serverWishlist.map((p) => p.id) : guestWishlistIds),
    [isAuthenticated, serverWishlist, guestWishlistIds]
  );

  const value = useMemo<StorePreviewContextValue>(
    () => ({
      bagItems: guestBagItems,
      wishlistIds: activeWishlistIds,
      wishlistProducts: serverWishlist,
      cartSummary: activeCartSummary,
      bagCount: activeCartSummary.itemCount,
      wishlistCount: activeWishlistIds.length,
      cartLoading,
      cartMutating,
      cartError,
      isGuestMode: !isAuthenticated,
      addToBag,
      updateItemQuantity,
      removeItem,
      clearCart,
      applyCoupon,
      removeCoupon,
      toggleWishlist,
      refreshCart,
      isInBag: (productId: string) =>
        activeCartSummary.items.some((item) => item.productId === productId),
      isWishlisted: (productId: string) => activeWishlistIds.includes(productId),
    }),
    [
      guestBagItems,
      activeWishlistIds,
      serverWishlist,
      activeCartSummary,
      cartLoading,
      cartMutating,
      cartError,
      isAuthenticated,
      addToBag,
      updateItemQuantity,
      removeItem,
      clearCart,
      applyCoupon,
      removeCoupon,
      toggleWishlist,
      refreshCart,
    ]
  );

  return <StorePreviewContext.Provider value={value}>{children}</StorePreviewContext.Provider>;
}

export function useStorePreview() {
  const context = useContext(StorePreviewContext);
  if (!context) {
    throw new Error('useStorePreview must be used within a StorePreviewProvider');
  }
  return context;
}
