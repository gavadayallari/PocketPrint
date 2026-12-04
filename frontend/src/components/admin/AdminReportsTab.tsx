import { useCallback, useEffect, useState } from 'react';
import { Download } from 'lucide-react';
import {
  fetchAdminSalesReportApi,
  type AdminSalesReportData,
} from '../../services/adminApi';
import { formatInr } from '../product/ProductCard';
import { Button } from '../ui/Button';
import { ErrorState } from '../ui/ErrorState';

export function AdminReportsTab() {
  const [days, setDays] = useState<number>(30);
  const [report, setReport] = useState<AdminSalesReportData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadReport = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await fetchAdminSalesReportApi(days);
      setReport(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load sales report.');
    } finally {
      setLoading(false);
    }
  }, [days]);

  useEffect(() => {
    loadReport();
  }, [loadReport]);

  function exportCsv() {
    if (!report) return;
    const rows = [
      ['Date', 'Paid Orders', 'Revenue (INR)', 'Discounts (INR)'],
      ...report.dailySeries.map((d) => [d.date, String(d.orders), String(d.revenue), String(d.discounts)]),
    ];
    const csvContent = rows.map((r) => r.join(',')).join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `pocketprint-sales-report-${report.days}d.csv`;
    anchor.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-border-subtle bg-warm-white p-6">
        <div>
          <h2 className="font-display text-xl font-semibold text-charcoal">Sales Reports</h2>
          <p className="text-xs sm:text-sm text-charcoal-muted">
            Paid revenue, top-performing items, and payment state summary.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <select
            value={days}
            onChange={(e) => setDays(Number(e.target.value))}
            aria-label="Report date window"
            className="h-10 rounded-full border border-border-subtle bg-soft-beige/30 px-4 text-xs font-medium focus:border-charcoal focus:outline-none"
          >
            <option value={7}>Last 7 Days</option>
            <option value={30}>Last 30 Days</option>
            <option value={90}>Last 90 Days</option>
          </select>

          <Button
            variant="secondary"
            size="sm"
            onClick={exportCsv}
            disabled={!report || report.dailySeries.length === 0}
            leftIcon={<Download className="h-3.5 w-3.5" />}
          >
            Export CSV
          </Button>
        </div>
      </div>

      {error && <ErrorState message={error} onRetry={loadReport} />}

      {loading ? (
        <div className="h-64 rounded-3xl bg-soft-beige animate-pulse" />
      ) : report ? (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="lg:col-span-7 rounded-3xl border border-border-subtle bg-warm-white p-6">
            <h3 className="font-display text-base font-semibold text-charcoal mb-4">
              Daily Paid Revenue
            </h3>
            {report.dailySeries.length === 0 ? (
              <p className="text-sm text-charcoal-muted">
                No paid orders recorded in the last {report.days} days.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs sm:text-sm">
                  <thead>
                    <tr className="border-b border-border-subtle text-xs text-charcoal-muted">
                      <th className="pb-3 font-medium">Date</th>
                      <th className="pb-3 font-medium">Orders</th>
                      <th className="pb-3 font-medium">Discounts</th>
                      <th className="pb-3 font-medium text-right">Revenue</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border-subtle/70">
                    {report.dailySeries.map((day) => (
                      <tr key={day.date}>
                        <td className="py-3 font-medium text-charcoal">{day.date}</td>
                        <td className="py-3 text-charcoal-muted">{day.orders}</td>
                        <td className="py-3 text-charcoal-muted">{formatInr(day.discounts)}</td>
                        <td className="py-3 text-right font-semibold text-charcoal">
                          {formatInr(day.revenue)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          <div className="lg:col-span-5 space-y-6">
            <div className="rounded-3xl border border-border-subtle bg-warm-white p-6">
              <h3 className="font-display text-base font-semibold text-charcoal mb-4">
                Top Selling Products
              </h3>
              {report.topProducts.length === 0 ? (
                <p className="text-sm text-charcoal-muted">No product sales data yet.</p>
              ) : (
                <ul className="divide-y divide-border-subtle/70">
                  {report.topProducts.map((item) => (
                    <li
                      key={item.slug}
                      className="flex items-center justify-between gap-3 py-3 text-sm"
                    >
                      <div>
                        <p className="font-medium text-charcoal">{item.name}</p>
                        <p className="text-xs text-charcoal-muted">{item.unitsSold} unit(s) sold</p>
                      </div>
                      <span className="font-semibold text-charcoal">
                        {formatInr(item.revenue)}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="rounded-3xl border border-border-subtle bg-warm-white p-6">
              <h3 className="font-display text-base font-semibold text-charcoal mb-4">
                Payment Status Breakdown
              </h3>
              {report.paymentSummary.length === 0 ? (
                <p className="text-sm text-charcoal-muted">No orders in window.</p>
              ) : (
                <ul className="space-y-2.5 text-sm">
                  {report.paymentSummary.map((row) => (
                    <li
                      key={row.paymentStatus}
                      className="flex items-center justify-between capitalize"
                    >
                      <span className="text-charcoal-muted">
                        {row.paymentStatus} ({row.count})
                      </span>
                      <span className="font-semibold text-charcoal">
                        {formatInr(row.amount)}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

