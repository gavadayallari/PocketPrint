import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Package, Truck, XCircle } from 'lucide-react';
import { Layout } from '../components/layout/Layout';
import { formatInr } from '../components/product/ProductCard';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { EmptyState } from '../components/ui/EmptyState';
import { ErrorState } from '../components/ui/ErrorState';
import { cancelOrderApi, fetchMyOrdersApi } from '../services/orderApi';
import type { OrderRecord, OrderStatus } from '../types';

function getStatusVariant(status: OrderStatus): 'sage' | 'charcoal' | 'beige' | 'outline' {
  if (status === 'confirmed' || status === 'delivered') return 'sage';
  if (status === 'shipped' || status === 'packed') return 'charcoal';
  if (status === 'cancelled') return 'outline';
  return 'beige';
}

export function OrdersPage() {
  const navigate = useNavigate();
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [cancellingOrder, setCancellingOrder] = useState<string | null>(null);

  const loadOrders = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await fetchMyOrdersApi();
      setOrders(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load your orders.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  async function handleCancelOrder(orderNumber: string) {
    try {
      setCancellingOrder(orderNumber);
      const updated = await cancelOrderApi(orderNumber);
      setOrders((prev) =>
        prev.map((o) => (o.orderNumber === orderNumber ? updated : o))
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to cancel order.');
    } finally {
      setCancellingOrder(null);
    }
  }

  return (
    <Layout>
      <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        <div className="border-b border-border-subtle pb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <Badge variant="sage" className="mb-3">
              Order History
            </Badge>
            <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-charcoal">
              My Orders
            </h1>
            <p className="mt-1.5 text-sm text-charcoal-muted">
              Review past PocketPrint purchases, payment verification status, and live tracking.
            </p>
          </div>
          <Link to="/track-order">
            <Button variant="outline" size="sm" leftIcon={<Truck className="h-4 w-4" />}>
              Track an Order
            </Button>
          </Link>
        </div>

        {error && (
          <div className="mt-6">
            <ErrorState message={error} onRetry={loadOrders} />
          </div>
        )}

        <div className="mt-10">
          {loading ? (
            <div className="space-y-4 animate-pulse">
              <div className="h-40 rounded-3xl bg-soft-beige" />
              <div className="h-40 rounded-3xl bg-soft-beige" />
            </div>
          ) : orders.length === 0 ? (
            <EmptyState
              title="No orders yet"
              description="Once you complete a checkout, your verified PocketPrint orders and tracking timelines will appear here."
              icon={<Package className="h-5 w-5" />}
              actionLabel="Browse Products"
              onAction={() => navigate('/shop')}
            />
          ) : (
            <div className="space-y-6">
              {orders.map((order) => {
                const canCancel = ['placed', 'confirmed'].includes(order.orderStatus);
                return (
                  <article
                    key={order._id}
                    className="rounded-3xl border border-border-subtle bg-warm-white p-6 sm:p-7 space-y-5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border-subtle pb-4">
                      <div>
                        <p className="font-display text-base sm:text-lg font-semibold text-charcoal">
                          {order.orderNumber}
                        </p>
                        <p className="text-xs text-charcoal-muted">
                          Placed on {new Date(order.createdAt).toLocaleDateString('en-IN', {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric',
                          })}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <Badge variant={getStatusVariant(order.orderStatus)} className="capitalize">
                          Order: {order.orderStatus}
                        </Badge>
                        <Badge variant="outline" className="capitalize">
                          Payment: {order.paymentStatus}
                        </Badge>
                      </div>
                    </div>

                    <ul className="divide-y divide-border-subtle/70">
                      {order.items.map((item, idx) => (
                        <li
                          key={`${item.product}-${idx}`}
                          className="flex items-center gap-4 py-3 first:pt-0 last:pb-0"
                        >
                          <img
                            src={item.image}
                            alt={item.name}
                            className="h-14 w-14 rounded-xl border border-border-subtle bg-soft-beige object-cover"
                          />
                          <div className="flex-1 min-w-0">
                            <Link
                              to={`/product/${item.slug}`}
                              className="text-sm font-medium text-charcoal hover:underline"
                            >
                              {item.name}
                            </Link>
                            <p className="text-xs text-charcoal-muted">
                              Qty {item.quantity}
                              {item.selectedSwatch ? ` • ${item.selectedSwatch}` : ''}
                            </p>
                          </div>
                          <p className="text-sm font-semibold text-charcoal">
                            {formatInr(item.lineTotal)}
                          </p>
                        </li>
                      ))}
                    </ul>

                    <div className="flex flex-wrap items-center justify-between gap-4 border-t border-border-subtle pt-4">
                      <div>
                        <span className="text-xs text-charcoal-muted">Order Total: </span>
                        <span className="font-display text-base font-semibold text-charcoal">
                          {formatInr(order.totalAmount)}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-2.5">
                        <Link to={`/track-order/${order.orderNumber}`}>
                          <Button variant="secondary" size="sm" leftIcon={<Truck className="h-3.5 w-3.5" />}>
                            Track Order
                          </Button>
                        </Link>
                        {canCancel && (
                          <Button
                            variant="outline"
                            size="sm"
                            isLoading={cancellingOrder === order.orderNumber}
                            onClick={() => handleCancelOrder(order.orderNumber)}
                            leftIcon={<XCircle className="h-3.5 w-3.5" />}
                          >
                            Cancel
                          </Button>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}

