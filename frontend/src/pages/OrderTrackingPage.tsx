import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { useParams } from 'react-router-dom';
import { Check, Clock, PackageCheck, Search, Truck, XCircle } from 'lucide-react';
import { Layout } from '../components/layout/Layout';
import { formatInr } from '../components/product/ProductCard';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { ErrorState } from '../components/ui/ErrorState';
import { useAuth } from '../context/AuthContext';
import { trackOrderApi } from '../services/orderApi';
import type { OrderStatus, OrderTrackingInfo } from '../types';

const PIPELINE_STEPS: { status: OrderStatus; label: string }[] = [
  { status: 'placed', label: 'Order Placed' },
  { status: 'confirmed', label: 'Confirmed' },
  { status: 'packed', label: 'Packed' },
  { status: 'shipped', label: 'Shipped' },
  { status: 'delivered', label: 'Delivered' },
];

export function OrderTrackingPage() {
  const { orderNumber: routeOrderNumber } = useParams<{ orderNumber?: string }>();
  const { isAuthenticated } = useAuth();

  const [orderNumberInput, setOrderNumberInput] = useState(routeOrderNumber || '');
  const [emailInput, setEmailInput] = useState('');
  const [tracking, setTracking] = useState<OrderTrackingInfo | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const performLookup = useCallback(
    async (ordNum: string, email?: string) => {
      if (!ordNum.trim()) return;
      try {
        setLoading(true);
        setError(null);
        const result = await trackOrderApi(ordNum, email);
        setTracking(result);
      } catch (err) {
        setTracking(null);
        setError(err instanceof Error ? err.message : 'Unable to find tracking details.');
      } finally {
        setLoading(false);
      }
    },
    []
  );

  useEffect(() => {
    if (routeOrderNumber && isAuthenticated) {
      setOrderNumberInput(routeOrderNumber);
      performLookup(routeOrderNumber);
    }
  }, [routeOrderNumber, isAuthenticated, performLookup]);

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    performLookup(orderNumberInput, emailInput);
  }

  const currentStepIndex = tracking
    ? PIPELINE_STEPS.findIndex((s) => s.status === tracking.orderStatus)
    : -1;

  return (
    <Layout>
      <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        <div className="text-center max-w-2xl mx-auto">
          <Badge variant="sage" className="mb-3">
            Live Order Status
          </Badge>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-charcoal">
            Track Your Order
          </h1>
          <p className="mt-2.5 text-sm sm:text-base text-charcoal-muted">
            Enter your PocketPrint order number{isAuthenticated ? '' : ' and email address'} to
            view real-time fulfillment milestones.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="mt-8 rounded-3xl border border-border-subtle bg-warm-white p-6 sm:p-8 shadow-(--shadow-card)"
        >
          <div className={`grid grid-cols-1 gap-4 ${isAuthenticated ? 'sm:grid-cols-3' : 'sm:grid-cols-5'}`}>
            <div className={isAuthenticated ? 'sm:col-span-2' : 'sm:col-span-2'}>
              <label className="block text-xs font-semibold uppercase tracking-wider text-charcoal">
                Order Number
              </label>
              <input
                type="text"
                required
                value={orderNumberInput}
                onChange={(e) => setOrderNumberInput(e.target.value.toUpperCase())}
                placeholder="e.g. PP-20261203-A1B2C3"
                className="mt-1.5 h-11 w-full rounded-2xl border border-border-subtle bg-soft-beige/30 px-4 text-sm uppercase focus:border-charcoal focus:bg-warm-white focus:outline-none"
              />
            </div>

            {!isAuthenticated && (
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold uppercase tracking-wider text-charcoal">
                  Order Email
                </label>
                <input
                  type="email"
                  required
                  value={emailInput}
                  onChange={(e) => setEmailInput(e.target.value)}
                  placeholder="you@example.com"
                  className="mt-1.5 h-11 w-full rounded-2xl border border-border-subtle bg-soft-beige/30 px-4 text-sm focus:border-charcoal focus:bg-warm-white focus:outline-none"
                />
              </div>
            )}

            <div className="flex items-end">
              <Button
                type="submit"
                isLoading={loading}
                leftIcon={<Search className="h-4 w-4" />}
                className="w-full h-11"
              >
                Track
              </Button>
            </div>
          </div>
        </form>

        {error && (
          <div className="mt-8">
            <ErrorState title="Tracking lookup failed" message={error} />
          </div>
        )}

        {tracking && (
          <div className="mt-8 space-y-6">
            <div className="rounded-3xl border border-border-subtle bg-warm-white p-6 sm:p-8 space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border-subtle pb-5">
                <div>
                  <p className="font-display text-xl font-semibold text-charcoal">
                    {tracking.orderNumber}
                  </p>
                  <p className="mt-1 text-xs text-charcoal-muted">
                    Destination: {tracking.destination.city}, {tracking.destination.state}
                    {tracking.trackingCode ? ` • Courier Ref: ${tracking.trackingCode}` : ''}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  <Badge variant={tracking.orderStatus === 'cancelled' ? 'outline' : 'sage'} className="capitalize">
                    Status: {tracking.orderStatus}
                  </Badge>
                  <Badge variant="outline" className="capitalize">
                    Payment: {tracking.paymentStatus}
                  </Badge>
                </div>
              </div>

              {tracking.orderStatus === 'cancelled' ? (
                <div className="flex items-center gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-900">
                  <XCircle className="h-5 w-5 shrink-0" />
                  <span>This order has been cancelled.</span>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-5">
                  {PIPELINE_STEPS.map((step, index) => {
                    const completed = currentStepIndex >= index;
                    const active = currentStepIndex === index;
                    return (
                      <div
                        key={step.status}
                        className={`flex sm:flex-col items-center sm:items-start gap-3 rounded-2xl border p-4 transition-colors ${
                          completed
                            ? 'border-charcoal bg-soft-beige/65'
                            : 'border-border-subtle bg-warm-white opacity-60'
                        }`}
                      >
                        <span
                          className={`flex h-8 w-8 items-center justify-center rounded-full text-xs font-semibold ${
                            completed
                              ? 'bg-charcoal text-warm-white'
                              : 'bg-soft-beige text-charcoal-muted'
                          }`}
                        >
                          {completed ? (
                            active && step.status === 'shipped' ? (
                              <Truck className="h-4 w-4" />
                            ) : step.status === 'delivered' ? (
                              <PackageCheck className="h-4 w-4" />
                            ) : (
                              <Check className="h-4 w-4" />
                            )
                          ) : (
                            <Clock className="h-4 w-4" />
                          )}
                        </span>
                        <span className="text-xs font-semibold text-charcoal">{step.label}</span>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Timeline History */}
              <div className="border-t border-border-subtle pt-5">
                <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-charcoal mb-4">
                  Activity Log
                </h2>
                <ul className="space-y-3">
                  {tracking.statusHistory
                    .slice()
                    .reverse()
                    .map((event, idx) => (
                      <li key={idx} className="flex items-start justify-between gap-4 text-xs sm:text-sm">
                        <div>
                          <span className="font-semibold capitalize text-charcoal">
                            {event.status}
                          </span>
                          {event.note && (
                            <span className="text-charcoal-muted"> — {event.note}</span>
                          )}
                        </div>
                        <span className="text-xs text-charcoal-muted shrink-0">
                          {new Date(event.updatedAt).toLocaleString('en-IN')}
                        </span>
                      </li>
                    ))}
                </ul>
              </div>
            </div>

            <div className="rounded-3xl border border-border-subtle bg-warm-white p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-display text-base font-semibold text-charcoal">Order Items</h2>
                <span className="font-display text-sm font-semibold text-charcoal">
                  Total: {formatInr(tracking.totalAmount)}
                </span>
              </div>
              <ul className="divide-y divide-border-subtle">
                {tracking.items.map((item, idx) => (
                  <li key={idx} className="flex items-center gap-3.5 py-3">
                    <img
                      src={item.image}
                      alt={item.name}
                      className="h-12 w-12 rounded-xl border border-border-subtle bg-soft-beige object-cover"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="truncate text-sm font-medium text-charcoal">{item.name}</p>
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
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
}

