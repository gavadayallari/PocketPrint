import { useCallback, useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { CheckCircle2, MapPin, Package, Truck } from 'lucide-react';
import { Layout } from '../components/layout/Layout';
import { formatInr } from '../components/product/ProductCard';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { ErrorState } from '../components/ui/ErrorState';
import { fetchOrderByNumberApi } from '../services/orderApi';
import type { OrderRecord } from '../types';

export function OrderConfirmationPage() {
  const { orderNumber } = useParams<{ orderNumber: string }>();
  const location = useLocation();
  const preloaded = (location.state as { order?: OrderRecord } | null)?.order ?? null;

  const [order, setOrder] = useState<OrderRecord | null>(preloaded);
  const [loading, setLoading] = useState<boolean>(!preloaded);
  const [error, setError] = useState<string | null>(null);

  const loadOrder = useCallback(async () => {
    if (!orderNumber) return;
    try {
      setLoading(true);
      setError(null);
      const data = await fetchOrderByNumberApi(orderNumber);
      setOrder(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load order confirmation.');
    } finally {
      setLoading(false);
    }
  }, [orderNumber]);

  useEffect(() => {
    if (!preloaded) {
      loadOrder();
    }
  }, [preloaded, loadOrder]);

  return (
    <Layout>
      <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        {loading ? (
          <div className="space-y-4 animate-pulse">
            <div className="h-10 w-64 rounded-2xl bg-soft-beige" />
            <div className="h-64 rounded-3xl bg-soft-beige" />
          </div>
        ) : error || !order ? (
          <ErrorState
            title="Order confirmation unavailable"
            message={error || 'Order not found.'}
            onRetry={loadOrder}
          />
        ) : (
          <div className="space-y-8">
            <div className="rounded-[2rem] border border-border-subtle bg-soft-beige/45 p-8 sm:p-10 text-center">
              <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-sage-green text-charcoal">
                <CheckCircle2 className="h-7 w-7" />
              </div>
              <Badge variant="sage" className="mb-3">
                Payment Verified
              </Badge>
              <h1 className="font-display text-3xl sm:text-4xl font-semibold text-charcoal">
                Thank you for your order
              </h1>
              <p className="mt-2 text-sm text-charcoal-muted">
                Order <strong className="font-semibold text-charcoal">{order.orderNumber}</strong> is{' '}
                <span className="capitalize">{order.orderStatus}</span>.
              </p>
              {order.razorpayPaymentId && (
                <p className="mt-1 text-xs text-charcoal-muted">
                  Razorpay Payment ID: <code className="font-mono">{order.razorpayPaymentId}</code>
                </p>
              )}

              <div className="mt-7 flex flex-wrap justify-center gap-3">
                <Link to={`/track-order/${order.orderNumber}`}>
                  <Button leftIcon={<Truck className="h-4 w-4" />}>Track Order</Button>
                </Link>
                <Link to="/orders">
                  <Button variant="outline" leftIcon={<Package className="h-4 w-4" />}>
                    View All Orders
                  </Button>
                </Link>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              <div className="rounded-3xl border border-border-subtle bg-warm-white p-6">
                <h2 className="flex items-center gap-2 font-display text-base font-semibold text-charcoal">
                  <MapPin className="h-4 w-4 text-sage-dark" />
                  Shipping Address
                </h2>
                <p className="mt-3 text-sm font-medium text-charcoal">
                  {order.shippingAddress.fullName}
                </p>
                <p className="mt-1 text-xs sm:text-sm text-charcoal-muted">
                  {order.shippingAddress.line1}
                  {order.shippingAddress.line2 ? `, ${order.shippingAddress.line2}` : ''}
                </p>
                <p className="text-xs sm:text-sm text-charcoal-muted">
                  {order.shippingAddress.city}, {order.shippingAddress.state}{' '}
                  {order.shippingAddress.postalCode}
                </p>
                <p className="mt-2 text-xs text-charcoal-muted">
                  Phone: {order.shippingAddress.phone}
                </p>
              </div>

              <div className="rounded-3xl border border-border-subtle bg-warm-white p-6">
                <h2 className="font-display text-base font-semibold text-charcoal">
                  Payment Breakdown
                </h2>
                <dl className="mt-3 space-y-2 text-sm">
                  <div className="flex justify-between text-charcoal-muted">
                    <dt>Subtotal</dt>
                    <dd className="text-charcoal">{formatInr(order.subtotal)}</dd>
                  </div>
                  {order.discountAmount > 0 && (
                    <div className="flex justify-between text-sage-dark">
                      <dt>Discount ({order.couponCode})</dt>
                      <dd>-{formatInr(order.discountAmount)}</dd>
                    </div>
                  )}
                  <div className="flex justify-between text-charcoal-muted">
                    <dt>Shipping</dt>
                    <dd className="text-charcoal">
                      {order.shippingFee === 0 ? 'Free' : formatInr(order.shippingFee)}
                    </dd>
                  </div>
                  <div className="flex justify-between border-t border-border-subtle pt-2 font-semibold text-charcoal">
                    <dt>Total Paid</dt>
                    <dd className="font-display">{formatInr(order.totalAmount)}</dd>
                  </div>
                </dl>
              </div>
            </div>

            <div className="rounded-3xl border border-border-subtle bg-warm-white p-6">
              <h2 className="font-display text-base font-semibold text-charcoal mb-4">
                Items Ordered
              </h2>
              <ul className="divide-y divide-border-subtle">
                {order.items.map((item, idx) => (
                  <li key={`${item.product}-${idx}`} className="flex items-center gap-4 py-3.5">
                    <img
                      src={item.image}
                      alt={item.name}
                      className="h-16 w-16 rounded-2xl border border-border-subtle bg-soft-beige object-cover"
                    />
                    <div className="flex-1 min-w-0">
                      <Link
                        to={`/product/${item.slug}`}
                        className="font-medium text-sm text-charcoal hover:underline"
                      >
                        {item.name}
                      </Link>
                      <p className="text-xs text-charcoal-muted">
                        Qty {item.quantity} × {formatInr(item.unitPrice)}
                        {item.selectedSwatch ? ` • ${item.selectedSwatch}` : ''}
                      </p>
                    </div>
                    <p className="font-semibold text-sm text-charcoal">
                      {formatInr(item.lineTotal)}
                    </p>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
}

