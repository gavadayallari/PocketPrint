import { useCallback, useEffect, useState } from 'react';
import {
  fetchAdminCustomersApi,
  updateAdminCustomerStatusApi,
  type AdminCustomerDto,
} from '../../services/adminApi';
import { formatInr } from '../product/ProductCard';
import { Badge } from '../ui/Badge';
import { ErrorState } from '../ui/ErrorState';

export function AdminCustomersTab() {
  const [customers, setCustomers] = useState<AdminCustomerDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadCustomers = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const list = await fetchAdminCustomersApi();
      setCustomers(list);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load customers.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCustomers();
  }, [loadCustomers]);

  async function handleToggleActive(customer: AdminCustomerDto) {
    setError(null);
    try {
      await updateAdminCustomerStatusApi(customer.id, !customer.isActive);
      setCustomers((prev) =>
        prev.map((c) => (c.id === customer.id ? { ...c, isActive: !customer.isActive } : c))
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update customer status.');
    }
  }

  return (
    <div className="space-y-6">
      <div className="rounded-3xl border border-border-subtle bg-warm-white p-6">
        <h2 className="font-display text-xl font-semibold text-charcoal">
          Customer Management ({customers.length})
        </h2>
        <p className="text-xs sm:text-sm text-charcoal-muted">
          View registered customer accounts, lifetime paid spend, and account status.
        </p>
      </div>

      {error && <ErrorState message={error} onRetry={loadCustomers} />}

      {loading ? (
        <div className="h-56 rounded-3xl bg-soft-beige animate-pulse" />
      ) : customers.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-border-subtle p-10 text-center text-sm text-charcoal-muted">
          No customer accounts registered yet.
        </div>
      ) : (
        <div className="overflow-x-auto rounded-3xl border border-border-subtle bg-warm-white">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-border-subtle text-xs text-charcoal-muted">
                <th className="p-4 font-medium">Customer</th>
                <th className="p-4 font-medium">Orders</th>
                <th className="p-4 font-medium">Paid Spend</th>
                <th className="p-4 font-medium">Status</th>
                <th className="p-4 font-medium text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-subtle/70">
              {customers.map((c) => (
                <tr key={c.id}>
                  <td className="p-4">
                    <p className="font-medium text-charcoal">{c.name}</p>
                    <p className="text-xs text-charcoal-muted">{c.email}</p>
                  </td>
                  <td className="p-4 text-charcoal">{c.orderCount}</td>
                  <td className="p-4 font-semibold text-charcoal">{formatInr(c.totalSpent)}</td>
                  <td className="p-4">
                    <Badge variant={c.isActive ? 'sage' : 'outline'}>
                      {c.isActive ? 'Active' : 'Disabled'}
                    </Badge>
                  </td>
                  <td className="p-4 text-right">
                    <button
                      type="button"
                      onClick={() => handleToggleActive(c)}
                      className="rounded-full border border-border-subtle px-3.5 py-1.5 text-xs font-medium text-charcoal hover:bg-soft-beige"
                    >
                      {c.isActive ? 'Disable' : 'Enable'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

