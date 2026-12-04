import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  Info,
  Minus,
  Plus,
  ShoppingBag,
  Tag,
  Trash2,
  Truck,
  X,
} from 'lucide-react';
import { Layout } from '../components/layout/Layout';
import { formatInr } from '../components/product/ProductCard';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { EmptyState } from '../components/ui/EmptyState';
import { ErrorState } from '../components/ui/ErrorState';
import { useAuth } from '../context/AuthContext';
import { useStorePreview } from '../context/StorePreviewContext';

export function CartPage() {
  const { isAuthenticated } = useAuth();
  const {
    cartSummary,
    cartLoading,
    cartMutating,
    cartError,
    isGuestMode,
    updateItemQuantity,
    removeItem,
    clearCart,
    applyCoupon,
    removeCoupon,
    refreshCart,
  } = useStorePreview();
  const navigate = useNavigate();

  const [couponCode, setCouponCode] = useState('');
  const [couponError, setCouponError] = useState<string | null>(null);
  const [couponBusy, setCouponBusy] = useState(false);

  const progressPercent = Math.min(
    100,
    Math.round(
      ((cartSummary.freeShippingThreshold - cartSummary.amountForFreeShipping) /
        cartSummary.freeShippingThreshold) *
        100
    )
  );

  async function handleCouponSubmit(e: FormEvent) {
    e.preventDefault();
    setCouponError(null);
    const trimmed = couponCode.trim();
    if (!trimmed) return;

    try {
      setCouponBusy(true);
      await applyCoupon(trimmed);
      setCouponCode('');
    } catch (err) {
      setCouponError(err instanceof Error ? err.message : 'Unable to apply coupon.');
    } finally {
      setCouponBusy(false);
    }
  }

  return (
    <Layout>
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        <div className="flex flex-col gap-4 border-b border-border-subtle pb-8 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <Badge variant="sage" className="mb-3">
              Your Shopping Bag
            </Badge>
            <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-charcoal">
              Shopping Bag
            </h1>
            <p className="mt-1.5 text-sm text-charcoal-muted">
              {cartSummary.itemCount} item{cartSummary.itemCount === 1 ? '' : 's'} in your bag
            </p>
          </div>

          {cartSummary.items.length > 0 && (
            <button
              type="button"
              disabled={cartMutating}
              onClick={clearCart}
              className="text-xs font-medium text-charcoal-muted hover:text-red-700 transition-colors self-start sm:self-auto"
            >
              Clear bag
            </button>
          )}
        </div>

        {cartError && (
          <div className="mt-6">
            <ErrorState message={cartError} onRetry={refreshCart} />
          </div>
        )}

        {cartLoading ? (
          <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12 animate-pulse">
            <div className="lg:col-span-8 space-y-4">
              <div className="h-32 rounded-3xl bg-soft-beige" />
              <div className="h-32 rounded-3xl bg-soft-beige" />
            </div>
            <div className="lg:col-span-4 h-72 rounded-3xl bg-soft-beige" />
          </div>
        ) : cartSummary.items.length === 0 ? (
          <div className="mt-12">
            <EmptyState
              title="Your PocketPrint bag is empty"
              description="Explore portable thermal printers, mini Bluetooth companions, label makers, and archival thermal rolls."
              icon={<ShoppingBag className="h-5 w-5" />}
              actionLabel="Shop All Products"
              onAction={() => navigate('/shop')}
            />
          </div>
        ) : (
          <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-12">
            {/* Left Column: Cart Items */}
            <div className="lg:col-span-8 space-y-6">
              {/* Demo Free-Shipping Progress */}
              <div className="rounded-3xl border border-border-subtle bg-soft-beige/45 p-5">
                <div className="flex items-center gap-2.5 text-xs sm:text-sm font-medium text-charcoal">
                  <Truck className="h-4 w-4 text-sage-dark shrink-0" />
                  {cartSummary.amountForFreeShipping === 0 ? (
                    <span>You unlocked complimentary demo shipping!</span>
                  ) : (
                    <span>
                      Add{' '}
                      <strong className="font-semibold">
                        {formatInr(cartSummary.amountForFreeShipping)}
                      </strong>{' '}
                      more for complimentary demo shipping (threshold:{' '}
                      {formatInr(cartSummary.freeShippingThreshold)}).
                    </span>
                  )}
                </div>
                <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-warm-white">
                  <div
                    className="h-full rounded-full bg-sage-dark transition-all duration-300"
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>
              </div>

              {/* Server Stock or Coupon Warnings */}
              {(cartSummary.stockWarnings.length > 0 || cartSummary.couponMessage) && (
                <div className="space-y-2 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900">
                  {cartSummary.couponMessage && (
                    <p className="flex items-center gap-2">
                      <AlertCircle className="h-4 w-4 shrink-0" />
                      <span>{cartSummary.couponMessage}</span>
                    </p>
                  )}
                  {cartSummary.stockWarnings.map((warning) => (
                    <p key={warning} className="flex items-center gap-2">
                      <AlertCircle className="h-4 w-4 shrink-0" />
                      <span>{warning}</span>
                    </p>
                  ))}
                </div>
              )}

              {/* Items List */}
              <div className="divide-y divide-border-subtle rounded-3xl border border-border-subtle bg-warm-white">
                {cartSummary.items.map((item) => (
                  <div
                    key={item.id}
                    className="flex flex-col gap-5 p-5 sm:flex-row sm:items-center sm:p-6"
                  >
                    <Link
                      to={`/product/${item.slug}`}
                      className="h-28 w-28 shrink-0 overflow-hidden rounded-2xl border border-border-subtle bg-soft-beige"
                    >
                      <img
                        src={item.image}
                        alt={item.name}
                        className="h-full w-full object-cover"
                      />
                    </Link>

                    <div className="flex-1 space-y-1.5">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <Link
                            to={`/product/${item.slug}`}
                            className="font-display text-base sm:text-lg font-semibold text-charcoal hover:text-charcoal-muted"
                          >
                            {item.name}
                          </Link>
                          <p className="text-xs text-charcoal-muted">{item.subtitle}</p>
                        </div>

                        <p className="font-display text-base font-semibold text-charcoal shrink-0">
                          {formatInr(item.lineTotal)}
                        </p>
                      </div>

                      {item.selectedSwatch && (
                        <p className="text-xs text-charcoal-muted">
                          Finish: <span className="font-medium text-charcoal">{item.selectedSwatch}</span>
                        </p>
                      )}

                      <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
                        <div className="inline-flex h-9 items-center rounded-full border border-border-subtle bg-soft-beige/30 px-1.5">
                          <button
                            type="button"
                            disabled={cartMutating}
                            aria-label={`Decrease quantity for ${item.name}`}
                            onClick={() => updateItemQuantity(item.id, item.quantity - 1)}
                            className="flex h-7 w-7 items-center justify-center rounded-full text-charcoal hover:bg-soft-beige disabled:opacity-50"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <span className="w-8 text-center text-xs font-semibold text-charcoal">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            disabled={cartMutating || item.quantity >= item.stock}
                            aria-label={`Increase quantity for ${item.name}`}
                            onClick={() => updateItemQuantity(item.id, item.quantity + 1)}
                            className="flex h-7 w-7 items-center justify-center rounded-full text-charcoal hover:bg-soft-beige disabled:opacity-40"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>

                        <button
                          type="button"
                          disabled={cartMutating}
                          onClick={() => removeItem(item.id)}
                          className="inline-flex items-center gap-1.5 text-xs font-medium text-charcoal-muted hover:text-red-700 transition-colors"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          <span>Remove</span>
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Right Column: Server-Calculated Order Summary */}
            <aside className="lg:col-span-4 space-y-5">
              <div className="rounded-3xl border border-border-subtle bg-warm-white p-6 sm:p-7 space-y-6 sticky top-24">
                <h2 className="font-display text-xl font-semibold text-charcoal">Order Summary</h2>

                {/* Coupon Section */}
                <div className="space-y-2.5 border-b border-border-subtle pb-5">
                  <label htmlFor="coupon-input" className="block text-xs font-semibold uppercase tracking-wider text-charcoal">
                    Promo Code
                  </label>

                  {cartSummary.appliedCoupon ? (
                    <div className="flex items-center justify-between rounded-2xl bg-sage-green/40 px-4 py-2.5 text-xs">
                      <div className="flex items-center gap-2 text-charcoal">
                        <Tag className="h-3.5 w-3.5" />
                        <span className="font-semibold">{cartSummary.appliedCoupon.code}</span>
                        <span className="text-charcoal-muted">applied</span>
                      </div>
                      <button
                        type="button"
                        disabled={cartMutating}
                        onClick={removeCoupon}
                        aria-label="Remove coupon"
                        className="rounded-full p-1 text-charcoal hover:bg-warm-white/60"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ) : (
                    <form onSubmit={handleCouponSubmit} className="flex gap-2">
                      <input
                        id="coupon-input"
                        type="text"
                        value={couponCode}
                        onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                        placeholder="Enter code (try DEMO10)"
                        className="h-10 flex-1 rounded-full border border-border-subtle bg-soft-beige/30 px-4 text-xs uppercase text-charcoal placeholder:normal-case focus:border-charcoal focus:bg-warm-white focus:outline-none"
                      />
                      <Button
                        type="submit"
                        variant="secondary"
                        size="sm"
                        isLoading={couponBusy}
                        disabled={!couponCode.trim()}
                      >
                        Apply
                      </Button>
                    </form>
                  )}

                  {couponError && <p className="text-xs text-red-700">{couponError}</p>}
                  {isGuestMode && (
                    <p className="text-[11px] text-charcoal-muted">
                      Sign in to validate promo codes against MongoDB.
                    </p>
                  )}
                </div>

                {/* Price Breakdown */}
                <dl className="space-y-3 text-sm">
                  <div className="flex justify-between text-charcoal-muted">
                    <dt>Subtotal</dt>
                    <dd className="font-medium text-charcoal">{formatInr(cartSummary.subtotal)}</dd>
                  </div>

                  {cartSummary.discountAmount > 0 && (
                    <div className="flex justify-between text-sage-dark">
                      <dt>Discount ({cartSummary.appliedCoupon?.code})</dt>
                      <dd className="font-medium">-{formatInr(cartSummary.discountAmount)}</dd>
                    </div>
                  )}

                  <div className="flex justify-between text-charcoal-muted">
                    <dt>Estimated Shipping (Demo)</dt>
                    <dd className="font-medium text-charcoal">
                      {cartSummary.shippingFee === 0 ? 'Free' : formatInr(cartSummary.shippingFee)}
                    </dd>
                  </div>

                  <div className="flex justify-between border-t border-border-subtle pt-4 text-base font-semibold text-charcoal">
                    <dt>Total</dt>
                    <dd className="font-display text-lg">{formatInr(cartSummary.totalAmount)}</dd>
                  </div>
                </dl>

                {isAuthenticated ? (
                  <Button
                    size="lg"
                    disabled={cartSummary.hasStockIssues || cartMutating}
                    onClick={() => navigate('/checkout')}
                    rightIcon={<ArrowRight className="h-4 w-4" />}
                    className="w-full"
                  >
                    Proceed to Checkout
                  </Button>
                ) : (
                  <div className="space-y-2.5">
                    <Link to="/login" state={{ from: { pathname: '/checkout' } }}>
                      <Button
                        size="lg"
                        rightIcon={<ArrowRight className="h-4 w-4" />}
                        className="w-full"
                      >
                        Sign In to Checkout
                      </Button>
                    </Link>
                    <p className="text-center text-xs text-charcoal-muted">
                      Your guest bag items sync automatically when you sign in.
                    </p>
                  </div>
                )}

                <div className="flex items-start gap-2 rounded-2xl bg-soft-beige/45 p-3 text-[11px] text-charcoal-muted">
                  <Info className="h-3.5 w-3.5 shrink-0 text-sage-dark mt-0.5" />
                  <span>{cartSummary.shippingPolicyNote}</span>
                </div>
              </div>
            </aside>
          </div>
        )}
      </div>
    </Layout>
  );
}

