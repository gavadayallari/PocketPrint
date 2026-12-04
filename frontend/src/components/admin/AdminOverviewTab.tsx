import { useCallback, useEffect, useState } from 'react';
import { AlertTriangle, IndianRupee, Package, ShoppingBag, Users } from 'lucide-react';
import { formatInr } from '../product/ProductCard';
import { Badge } from '../ui/Badge';
import { ErrorState } from '../ui/ErrorState';
import { fetchAdminAnalyticsApi, type AdminAnalyticsData } from '../../services/adminApi';

export function AdminOverviewTab() {
  const [data, setData] = useState<AdminAnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadAnalytics = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await fetchAdminAnalyticsApi();
      setData(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load analytics.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAnalytics();
  }, [loadAnalytics]);

  if (loading) {
    return (
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4 animate-pulse">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="h-32 rounded-3xl bg-soft-beige" />
        ))}
      </div>
    );
  }

  if (error || !data) {
    return <ErrorState message={error || 'Analytics unavailable.'} onRetry={loadAnalytics} />;
  }

  const statCards = [
    {
      label: 'Total Revenue (Paid)',
      value: formatInr(data.metrics.totalRevenue),
      sub: `${data.metrics.paidOrders} paid order(s)`,
      icon: IndianRupee,
    },
    {
      label: 'Total Orders',
      value: String(data.metrics.totalOrders),
      sub: `${data.statusBreakdown.confirmed ?? 0} confirmed • ${data.statusBreakdown.shipped ?? 0} shipped`,
      icon: ShoppingBag,
    },
    {
      label: 'Total Customers',
      value: String(data.metrics.totalCustomers),
      sub: 'Registered customer accounts',
      icon: Users,
    },
    {
      label: 'Catalog Products',
      value: String(data.metrics.totalProducts),
      sub: `${data.lowStockProducts.length} low/out-of-stock alert(s)`,
      icon: Package,
    },
  ];

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="rounded-3xl border border-border-subtle bg-warm-white p-6"
            >
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold uppercase tracking-wider text-charcoal-muted">
                  {card.label}
                </p>
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-soft-beige text-charcoal">
                  <Icon className="h-4 w-4" />
                </span>
              </div>
              <p className="mt-3 font-display text-2xl sm:text-3xl font-semibold text-charcoal">
                {card.value}
              </p>
              <p className="mt-1 text-xs text-charcoal-muted">{card.sub}</p>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Recent Orders */}
        <div className="lg:col-span-7 rounded-3xl border border-border-subtle bg-warm-white p-6">
          <h2 className="font-display text-lg font-semibold text-charcoal mb-4">Recent Orders</h2>
          {data.recentOrders.length === 0 ? (
            <p className="text-sm text-charcoal-muted">No orders recorded yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-border-subtle text-xs text-charcoal-muted">
                    <th className="pb-3 font-medium">Order</th>
                    <th className="pb-3 font-medium">Customer</th>
                    <th className="pb-3 font-medium">Status</th>
                    <th className="pb-3 font-medium text-right">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-subtle/70">
                  {data.recentOrders.map((order) => (
                    <tr key={order._id}>
                      <td className="py-3 font-medium text-charcoal">{order.orderNumber}</td>
                      <td className="py-3 text-charcoal-muted">
                        {order.user?.name || 'Customer'}
                      </td>
                      <td className="py-3">
                        <Badge variant="beige" className="capitalize">
                          {order.orderStatus}
                        </Badge>
                      </td>
                      <td className="py-3 text-right font-semibold text-charcoal">
                        {formatInr(order.totalAmount)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Low Stock Alerts */}
        <div className="lg:col-span-5 rounded-3xl border border-border-subtle bg-warm-white p-6">
          <div className="flex items-center gap-2 mb-4">
            <AlertTriangle className="h-4 w-4 text-amber-700" />
            <h2 className="font-display text-lg font-semibold text-charcoal">
              Low Stock Alerts (&le; 5 units)
            </h2>
          </div>

          {data.lowStockProducts.length === 0 ? (
            <p className="text-sm text-charcoal-muted">All active products have healthy stock.</p>
          ) : (
            <ul className="divide-y divide-border-subtle/70">
              {data.lowStockProducts.map((item) => (
                <li key={item._id} className="flex items-center justify-between gap-3 py-3 text-sm">
                  <div>
                    <p className="font-medium text-charcoal">{item.name}</p>
                    <p className="text-xs text-charcoal-muted">{item.categoryLabel}</p>
                  </div>
                  <Badge variant={item.stock === 0 ? 'outline' : 'sage'}>
                    {item.stock === 0 ? 'Out of Stock' : `${item.stock} left`}
                  </Badge>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}

