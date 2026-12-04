import { useCallback, useEffect, useState } from 'react';
import {
  fetchAdminOrdersApi,
  updateAdminOrderStatusApi,
} from '../../services/adminApi';
import type { OrderRecord, OrderStatus } from '../../types';
import { formatInr } from '../product/ProductCard';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { ErrorState } from '../ui/ErrorState';

const ORDER_STATUSES: OrderStatus[] = [
  'placed',
  'confirmed',
  'packed',
  'shipped',
  'delivered',
  'cancelled',
];

export function AdminOrdersTab() {
  const [orders, setOrders] = useState<
    (OrderRecord & { user?: { name: string; email: string } })[]
  >([]);
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [drafts, setDrafts] = useState<
    Record<string, { orderStatus: OrderStatus; trackingCode: string }>
  >({});
  const [savingId, setSavingId] = useState<string | null>(null);

  const loadOrders = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const list = await fetchAdminOrdersApi({
        status: statusFilter || undefined,
        q: searchQuery || undefined,
      });
      setOrders(list);
      setDrafts(
        list.reduce<Record<string, { orderStatus: OrderStatus; trackingCode: string }>>(
          (acc, order) => {
            acc[order._id] = {
              orderStatus: order.orderStatus,
              trackingCode: order.trackingCode || '',
            };
            return acc;
          },
          {}
        )
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load orders.');
    } finally {
      setLoading(false);
    }
  }, [statusFilter, searchQuery]);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  async function handleStatusSave(orderId: string) {
    const draft = drafts[orderId];
    if (!draft) return;
    setError(null);
    try {
      setSavingId(orderId);
      const updated = await updateAdminOrderStatusApi(orderId, {
        orderStatus: draft.orderStatus,
        trackingCode: draft.trackingCode.trim() || null,
      });
      setOrders((prev) =>
        prev.map((o) => (o._id === orderId ? { ...o, ...updated } : o))
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update order.');
    } finally {
      setSavingId(null);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-border-subtle bg-warm-white p-6">
        <div>
          <h2 className="font-display text-xl font-semibold text-charcoal">
            Order Management ({orders.length})
          </h2>
          <p className="text-xs sm:text-sm text-charcoal-muted">
            Filter orders, assign courier tracking codes, and advance fulfillment statuses.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search order #..."
            className="h-10 rounded-full border border-border-subtle bg-soft-beige/25 px-4 text-xs focus:border-charcoal focus:outline-none"
          />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label="Filter orders by status"
            className="h-10 rounded-full border border-border-subtle bg-soft-beige/25 px-4 text-xs font-medium focus:border-charcoal focus:outline-none"
          >
            <option value="">All Statuses</option>
            {ORDER_STATUSES.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>
        </div>
      </div>

      {error && <ErrorState message={error} onRetry={loadOrders} />}

      {loading ? (
        <div className="h-64 rounded-3xl bg-soft-beige animate-pulse" />
      ) : orders.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-border-subtle p-10 text-center text-sm text-charcoal-muted">
          No orders match your filter.
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => {
            const draft = drafts[order._id] || {
              orderStatus: order.orderStatus,
              trackingCode: order.trackingCode || '',
            };
            return (
              <div
                key={order._id}
                className="rounded-3xl border border-border-subtle bg-warm-white p-6 space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border-subtle pb-4">
                  <div>
                    <p className="font-display text-base font-semibold text-charcoal">
                      {order.orderNumber}
                    </p>
                    <p className="text-xs text-charcoal-muted">
                      {order.user?.name || 'Customer'} ({order.user?.email || '—'}) •{' '}
                      {new Date(order.createdAt).toLocaleString('en-IN')}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <Badge variant="beige" className="capitalize">
                      Payment: {order.paymentStatus}
                    </Badge>
                    <span className="font-display text-base font-semibold text-charcoal">
                      {formatInr(order.totalAmount)}
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-4">
                  <p className="text-xs text-charcoal-muted">
                    {order.items.length} item(s) • Ship to {order.shippingAddress.city},{' '}
                    {order.shippingAddress.state}
                  </p>

                  <div className="flex flex-wrap items-center gap-2.5">
                    <select
                      value={draft.orderStatus}
                      onChange={(e) =>
                        setDrafts((prev) => ({
                          ...prev,
                          [order._id]: {
                            ...draft,
                            orderStatus: e.target.value as OrderStatus,
                          },
                        }))
                      }
                      aria-label={`Order status for ${order.orderNumber}`}
                      className="h-9 rounded-full border border-border-subtle bg-soft-beige/30 px-3 text-xs font-medium capitalize focus:border-charcoal focus:outline-none"
                    >
                      {ORDER_STATUSES.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>

                    <input
                      type="text"
                      value={draft.trackingCode}
                      onChange={(e) =>
                        setDrafts((prev) => ({
                          ...prev,
                          [order._id]: { ...draft, trackingCode: e.target.value },
                        }))
                      }
                      placeholder="Courier tracking code"
                      className="h-9 rounded-full border border-border-subtle bg-soft-beige/30 px-3.5 text-xs focus:border-charcoal focus:outline-none"
                    />

                    <Button
                      size="sm"
                      isLoading={savingId === order._id}
                      onClick={() => handleStatusSave(order._id)}
                    >
                      Save Status
                    </Button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

