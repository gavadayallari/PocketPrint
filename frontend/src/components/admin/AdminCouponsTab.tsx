import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import {
  createAdminCouponApi,
  deleteAdminCouponApi,
  fetchAdminCouponsApi,
  updateAdminCouponApi,
  type AdminCouponDto,
} from '../../services/adminApi';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { ErrorState } from '../ui/ErrorState';

export function AdminCouponsTab() {
  const [coupons, setCoupons] = useState<AdminCouponDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [code, setCode] = useState('');
  const [description, setDescription] = useState('');
  const [discountType, setDiscountType] = useState<'percentage' | 'flat'>('percentage');
  const [discountValue, setDiscountValue] = useState(10);
  const [minOrderAmount, setMinOrderAmount] = useState(1000);
  const [maxDiscountAmount, setMaxDiscountAmount] = useState<string>('500');
  const [usageLimit, setUsageLimit] = useState<string>('');
  const [expiresAt, setExpiresAt] = useState('2027-12-31');
  const [isActive, setIsActive] = useState(true);
  const [saving, setSaving] = useState(false);

  const loadCoupons = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const list = await fetchAdminCouponsApi();
      setCoupons(list);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load coupons.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCoupons();
  }, [loadCoupons]);

  function resetForm() {
    setEditingId(null);
    setCode('');
    setDescription('');
    setDiscountType('percentage');
    setDiscountValue(10);
    setMinOrderAmount(1000);
    setMaxDiscountAmount('500');
    setUsageLimit('');
    setExpiresAt('2027-12-31');
    setIsActive(true);
  }

  function startEdit(c: AdminCouponDto) {
    setEditingId(c._id);
    setCode(c.code);
    setDescription(c.description);
    setDiscountType(c.discountType);
    setDiscountValue(c.discountValue);
    setMinOrderAmount(c.minOrderAmount);
    setMaxDiscountAmount(c.maxDiscountAmount !== null ? String(c.maxDiscountAmount) : '');
    setUsageLimit(c.usageLimit !== null ? String(c.usageLimit) : '');
    setExpiresAt(c.expiresAt.slice(0, 10));
    setIsActive(c.isActive);
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    try {
      setSaving(true);
      const payload = {
        code: code.trim().toUpperCase(),
        description: description.trim(),
        discountType,
        discountValue,
        minOrderAmount,
        maxDiscountAmount: maxDiscountAmount.trim() ? Number(maxDiscountAmount) : null,
        usageLimit: usageLimit.trim() ? Number(usageLimit) : null,
        expiresAt: new Date(expiresAt).toISOString(),
        isActive,
      };
      if (editingId) {
        await updateAdminCouponApi(editingId, payload);
      } else {
        await createAdminCouponApi(payload);
      }
      resetForm();
      await loadCoupons();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save coupon.');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    setError(null);
    try {
      await deleteAdminCouponApi(id);
      await loadCoupons();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to delete coupon.');
    }
  }

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
      <div className="lg:col-span-5">
        <form
          onSubmit={handleSubmit}
          className="rounded-3xl border border-border-subtle bg-warm-white p-6 space-y-4"
        >
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-semibold text-charcoal">
              {editingId ? 'Edit Coupon' : 'Create Coupon'}
            </h2>
            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="text-xs text-charcoal-muted hover:text-charcoal"
              >
                Cancel
              </button>
            )}
          </div>

          {error && <ErrorState message={error} />}

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-charcoal">
              Code
            </label>
            <input
              type="text"
              required
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase())}
              placeholder="WELCOME15"
              className="mt-1.5 h-10 w-full rounded-2xl border border-border-subtle bg-soft-beige/25 px-3.5 text-sm uppercase focus:border-charcoal focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-charcoal">
                Type
              </label>
              <select
                value={discountType}
                onChange={(e) => setDiscountType(e.target.value as 'percentage' | 'flat')}
                className="mt-1.5 h-10 w-full rounded-2xl border border-border-subtle bg-soft-beige/25 px-3 text-sm focus:border-charcoal focus:outline-none"
              >
                <option value="percentage">Percentage (%)</option>
                <option value="flat">Flat (₹)</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-charcoal">
                Value
              </label>
              <input
                type="number"
                min={1}
                required
                value={discountValue}
                onChange={(e) => setDiscountValue(Number(e.target.value))}
                className="mt-1.5 h-10 w-full rounded-2xl border border-border-subtle bg-soft-beige/25 px-3.5 text-sm focus:border-charcoal focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-charcoal">
                Min Order (₹)
              </label>
              <input
                type="number"
                min={0}
                value={minOrderAmount}
                onChange={(e) => setMinOrderAmount(Number(e.target.value))}
                className="mt-1.5 h-10 w-full rounded-2xl border border-border-subtle bg-soft-beige/25 px-3.5 text-sm focus:border-charcoal focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-charcoal">
                Max Cap (₹)
              </label>
              <input
                type="number"
                min={0}
                value={maxDiscountAmount}
                onChange={(e) => setMaxDiscountAmount(e.target.value)}
                placeholder="Optional"
                className="mt-1.5 h-10 w-full rounded-2xl border border-border-subtle bg-soft-beige/25 px-3.5 text-sm focus:border-charcoal focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-charcoal">
                Usage Limit
              </label>
              <input
                type="number"
                min={1}
                value={usageLimit}
                onChange={(e) => setUsageLimit(e.target.value)}
                placeholder="Unlimited"
                className="mt-1.5 h-10 w-full rounded-2xl border border-border-subtle bg-soft-beige/25 px-3.5 text-sm focus:border-charcoal focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-charcoal">
                Expires On
              </label>
              <input
                type="date"
                required
                value={expiresAt}
                onChange={(e) => setExpiresAt(e.target.value)}
                className="mt-1.5 h-10 w-full rounded-2xl border border-border-subtle bg-soft-beige/25 px-3.5 text-sm focus:border-charcoal focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-charcoal">
              Description
            </label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Seasonal promo"
              className="mt-1.5 h-10 w-full rounded-2xl border border-border-subtle bg-soft-beige/25 px-3.5 text-sm focus:border-charcoal focus:outline-none"
            />
          </div>

          <label className="flex items-center gap-2 text-sm text-charcoal">
            <input
              type="checkbox"
              checked={isActive}
              onChange={(e) => setIsActive(e.target.checked)}
              className="h-4 w-4 accent-charcoal"
            />
            <span>Active</span>
          </label>

          <Button type="submit" isLoading={saving} leftIcon={<Plus className="h-4 w-4" />} className="w-full">
            {editingId ? 'Update Coupon' : 'Create Coupon'}
          </Button>
        </form>
      </div>

      <div className="lg:col-span-7 space-y-4">
        {loading ? (
          <div className="h-48 rounded-3xl bg-soft-beige animate-pulse" />
        ) : (
          coupons.map((coupon) => (
            <div
              key={coupon._id}
              className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-border-subtle bg-warm-white p-5"
            >
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-base font-semibold text-charcoal">
                    {coupon.code}
                  </span>
                  <Badge variant={coupon.isActive ? 'sage' : 'outline'}>
                    {coupon.isActive ? 'Active' : 'Disabled'}
                  </Badge>
                </div>
                <p className="mt-1 text-xs text-charcoal-muted">
                  {coupon.discountType === 'percentage'
                    ? `${coupon.discountValue}% off`
                    : `₹${coupon.discountValue} flat off`}
                  {coupon.minOrderAmount > 0 ? ` • Min ₹${coupon.minOrderAmount}` : ''}
                  {coupon.maxDiscountAmount ? ` • Max ₹${coupon.maxDiscountAmount}` : ''}
                  {` • Used ${coupon.usedCount}${coupon.usageLimit ? `/${coupon.usageLimit}` : ''}`}
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => startEdit(coupon)}
                  aria-label={`Edit ${coupon.code}`}
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-border-subtle hover:bg-soft-beige"
                >
                  <Pencil className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(coupon._id)}
                  aria-label={`Delete ${coupon.code}`}
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-border-subtle text-red-700 hover:bg-red-50"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

