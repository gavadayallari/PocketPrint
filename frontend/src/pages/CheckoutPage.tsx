import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  Check,
  CreditCard,
  Info,
  Lock,
  MapPin,
  Plus,
  ShieldCheck,
} from 'lucide-react';
import { Layout } from '../components/layout/Layout';
import { formatInr } from '../components/product/ProductCard';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { EmptyState } from '../components/ui/EmptyState';
import { ErrorState } from '../components/ui/ErrorState';
import { useAuth } from '../context/AuthContext';
import { useStorePreview } from '../context/StorePreviewContext';
import { addAddressApi } from '../services/authApi';
import {
  createRazorpayOrderApi,
  getPaymentStatusApi,
  markPaymentFailedApi,
  verifyRazorpayPaymentApi,
} from '../services/orderApi';
import { loadRazorpayScript } from '../utils/loadRazorpay';
import type { AddressInput } from '../types';

const EMPTY_NEW_ADDRESS: AddressInput = {
  label: 'Home',
  fullName: '',
  phone: '',
  line1: '',
  line2: '',
  city: '',
  state: '',
  postalCode: '',
  country: 'India',
  isDefault: true,
};

export function CheckoutPage() {
  const { user, setUser } = useAuth();
  const { cartSummary, cartLoading, cartError, refreshCart } = useStorePreview();
  const navigate = useNavigate();

  const [selectedAddressId, setSelectedAddressId] = useState<string>('');
  const [showNewAddressForm, setShowNewAddressForm] = useState<boolean>(false);
  const [newAddress, setNewAddress] = useState<AddressInput>(EMPTY_NEW_ADDRESS);
  const [savingAddress, setSavingAddress] = useState<boolean>(false);
  const [addressError, setAddressError] = useState<string | null>(null);

  const [razorpayConfigured, setRazorpayConfigured] = useState<boolean | null>(null);
  const [paying, setPaying] = useState<boolean>(false);
  const [paymentError, setPaymentError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    getPaymentStatusApi()
      .then((res) => {
        if (active) setRazorpayConfigured(res.configured);
      })
      .catch(() => {
        if (active) setRazorpayConfigured(false);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!user) return;
    if (user.addresses.length > 0 && !selectedAddressId) {
      const defaultAddr = user.addresses.find((a) => a.isDefault) || user.addresses[0];
      setSelectedAddressId(defaultAddr._id);
    } else if (user.addresses.length === 0) {
      setShowNewAddressForm(true);
      setNewAddress((prev) => ({
        ...prev,
        fullName: user.name,
        phone: user.phone || '',
      }));
    }
  }, [user, selectedAddressId]);

  async function handleSaveNewAddress(e: FormEvent) {
    e.preventDefault();
    setAddressError(null);
    try {
      setSavingAddress(true);
      const updatedUser = await addAddressApi(newAddress);
      setUser(updatedUser);
      const latest = updatedUser.addresses[updatedUser.addresses.length - 1];
      if (latest) {
        setSelectedAddressId(latest._id);
      }
      setShowNewAddressForm(false);
    } catch (err) {
      setAddressError(err instanceof Error ? err.message : 'Unable to save shipping address.');
    } finally {
      setSavingAddress(false);
    }
  }

  const activeAddress = user?.addresses.find((a) => a._id === selectedAddressId) || null;

  async function handleRazorpayCheckout() {
    setPaymentError(null);

    if (!activeAddress) {
      setPaymentError('Please select or save a delivery address first.');
      return;
    }

    if (cartSummary.hasStockIssues) {
      setPaymentError('Resolve stock issues in your bag before paying.');
      return;
    }

    try {
      setPaying(true);

      const sdkLoaded = await loadRazorpayScript();
      if (!sdkLoaded || !window.Razorpay) {
        throw new Error('Unable to load Razorpay Checkout SDK. Check your internet connection.');
      }

      const initData = await createRazorpayOrderApi({ addressId: activeAddress._id });

      const rzp = new window.Razorpay({
        key: initData.keyId,
        amount: initData.amount,
        currency: initData.currency,
        name: 'PocketPrint',
        description: `Order ${initData.orderNumber}`,
        order_id: initData.razorpayOrderId,
        prefill: {
          name: initData.customer.name,
          email: initData.customer.email,
          contact: initData.customer.phone,
        },
        theme: {
          color: '#20221F',
        },
        handler: async (response) => {
          try {
            const verifiedOrder = await verifyRazorpayPaymentApi({
              orderNumber: initData.orderNumber,
              razorpayOrderId: response.razorpay_order_id,
              razorpayPaymentId: response.razorpay_payment_id,
              razorpaySignature: response.razorpay_signature,
            });
            await refreshCart();
            navigate(`/order-confirmation/${verifiedOrder.orderNumber}`, {
              replace: true,
              state: { order: verifiedOrder },
            });
          } catch (verifyErr) {
            setPaymentError(
              verifyErr instanceof Error
                ? verifyErr.message
                : 'Payment verification failed on server.'
            );
            setPaying(false);
          }
        },
        modal: {
          ondismiss: async () => {
            await markPaymentFailedApi({
              orderNumber: initData.orderNumber,
              reason: 'Checkout modal closed before completing payment.',
            }).catch(() => {});
            setPaymentError('Payment window closed before completion.');
            setPaying(false);
          },
        },
      });

      rzp.on('payment.failed', async (failEvent) => {
        const reason = failEvent?.error?.description || 'Payment failed in Razorpay gateway.';
        await markPaymentFailedApi({
          orderNumber: initData.orderNumber,
          reason,
        }).catch(() => {});
        setPaymentError(reason);
        setPaying(false);
      });

      rzp.open();
    } catch (err) {
      setPaymentError(err instanceof Error ? err.message : 'Unable to initiate Razorpay payment.');
      setPaying(false);
    }
  }

  return (
    <Layout>
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        <div className="mb-8 flex items-center justify-between gap-4 border-b border-border-subtle pb-6">
          <div>
            <Badge variant="sage" className="mb-2">
              Server-Validated Checkout
            </Badge>
            <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-charcoal">
              Checkout
            </h1>
          </div>

          <Link
            to="/cart"
            className="inline-flex items-center gap-2 text-sm font-medium text-charcoal-muted hover:text-charcoal"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to Bag</span>
          </Link>
        </div>

        {cartError && (
          <div className="mb-6">
            <ErrorState message={cartError} onRetry={refreshCart} />
          </div>
        )}

        {cartLoading ? (
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 animate-pulse">
            <div className="lg:col-span-7 h-80 rounded-3xl bg-soft-beige" />
            <div className="lg:col-span-5 h-80 rounded-3xl bg-soft-beige" />
          </div>
        ) : cartSummary.items.length === 0 ? (
          <EmptyState
            title="No items ready for checkout"
            description="Add products to your PocketPrint bag before proceeding to checkout."
            actionLabel="Browse Shop"
            onAction={() => navigate('/shop')}
          />
        ) : (
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7 space-y-8">
              {/* Step 1: Shipping Address */}
              <section className="rounded-3xl border border-border-subtle bg-warm-white p-6 sm:p-8 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <MapPin className="h-5 w-5 text-sage-dark" />
                    <h2 className="font-display text-xl font-semibold text-charcoal">
                      1. Delivery Address
                    </h2>
                  </div>

                  {!showNewAddressForm && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setShowNewAddressForm(true)}
                      leftIcon={<Plus className="h-3.5 w-3.5" />}
                    >
                      New Address
                    </Button>
                  )}
                </div>

                {user && user.addresses.length > 0 && (
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {user.addresses.map((addr) => {
                      const selected = selectedAddressId === addr._id;
                      return (
                        <button
                          key={addr._id}
                          type="button"
                          onClick={() => setSelectedAddressId(addr._id)}
                          className={`flex flex-col items-start rounded-2xl border p-4 text-left transition-all ${
                            selected
                              ? 'border-charcoal bg-soft-beige/65 ring-1 ring-charcoal/20'
                              : 'border-border-subtle bg-warm-white hover:border-charcoal/40'
                          }`}
                        >
                          <div className="flex w-full items-center justify-between gap-2 mb-1.5">
                            <span className="text-xs font-semibold uppercase tracking-wider text-charcoal">
                              {addr.label}
                            </span>
                            {selected && <Check className="h-4 w-4 text-charcoal" />}
                          </div>
                          <p className="text-sm font-medium text-charcoal">{addr.fullName}</p>
                          <p className="mt-0.5 text-xs text-charcoal-muted">
                            {addr.line1}, {addr.city}, {addr.state} {addr.postalCode}
                          </p>
                          <p className="mt-1 text-xs text-charcoal-muted">{addr.phone}</p>
                        </button>
                      );
                    })}
                  </div>
                )}

                {addressError && (
                  <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-800">
                    {addressError}
                  </div>
                )}

                {showNewAddressForm && (
                  <form
                    onSubmit={handleSaveNewAddress}
                    className="rounded-2xl border border-border-subtle bg-soft-beige/35 p-5 space-y-4"
                  >
                    <h3 className="text-sm font-semibold text-charcoal">Add Shipping Address</h3>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <input
                        type="text"
                        required
                        value={newAddress.label}
                        onChange={(e) => setNewAddress({ ...newAddress, label: e.target.value })}
                        placeholder="Label (Home / Office)"
                        className="h-11 rounded-2xl border border-border-subtle bg-warm-white px-4 text-sm focus:border-charcoal focus:outline-none"
                      />
                      <input
                        type="text"
                        required
                        value={newAddress.fullName}
                        onChange={(e) => setNewAddress({ ...newAddress, fullName: e.target.value })}
                        placeholder="Full Name"
                        className="h-11 rounded-2xl border border-border-subtle bg-warm-white px-4 text-sm focus:border-charcoal focus:outline-none"
                      />
                      <input
                        type="tel"
                        required
                        value={newAddress.phone}
                        onChange={(e) => setNewAddress({ ...newAddress, phone: e.target.value })}
                        placeholder="Phone Number"
                        className="h-11 rounded-2xl border border-border-subtle bg-warm-white px-4 text-sm focus:border-charcoal focus:outline-none"
                      />
                      <input
                        type="text"
                        required
                        value={newAddress.postalCode}
                        onChange={(e) =>
                          setNewAddress({ ...newAddress, postalCode: e.target.value })
                        }
                        placeholder="Postal Code"
                        className="h-11 rounded-2xl border border-border-subtle bg-warm-white px-4 text-sm focus:border-charcoal focus:outline-none"
                      />
                    </div>

                    <input
                      type="text"
                      required
                      value={newAddress.line1}
                      onChange={(e) => setNewAddress({ ...newAddress, line1: e.target.value })}
                      placeholder="Address Line 1 (House, Street)"
                      className="h-11 w-full rounded-2xl border border-border-subtle bg-warm-white px-4 text-sm focus:border-charcoal focus:outline-none"
                    />

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <input
                        type="text"
                        required
                        value={newAddress.city}
                        onChange={(e) => setNewAddress({ ...newAddress, city: e.target.value })}
                        placeholder="City"
                        className="h-11 rounded-2xl border border-border-subtle bg-warm-white px-4 text-sm focus:border-charcoal focus:outline-none"
                      />
                      <input
                        type="text"
                        required
                        value={newAddress.state}
                        onChange={(e) => setNewAddress({ ...newAddress, state: e.target.value })}
                        placeholder="State"
                        className="h-11 rounded-2xl border border-border-subtle bg-warm-white px-4 text-sm focus:border-charcoal focus:outline-none"
                      />
                    </div>

                    <div className="flex gap-2">
                      <Button type="submit" size="sm" isLoading={savingAddress}>
                        Save &amp; Select Address
                      </Button>
                      {(user?.addresses.length ?? 0) > 0 && (
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => setShowNewAddressForm(false)}
                        >
                          Cancel
                        </Button>
                      )}
                    </div>
                  </form>
                )}
              </section>

              {/* Step 2: Razorpay Payment */}
              <section className="rounded-3xl border border-border-subtle bg-warm-white p-6 sm:p-8 space-y-4">
                <div className="flex items-center gap-2.5">
                  <ShieldCheck className="h-5 w-5 text-sage-dark" />
                  <h2 className="font-display text-xl font-semibold text-charcoal">
                    2. Razorpay Secure Payment
                  </h2>
                </div>
                <p className="text-sm text-charcoal-muted leading-relaxed">
                  Totals are computed on the server from MongoDB catalog prices. Payment
                  authenticity is verified via Razorpay HMAC-SHA256 signature verification before
                  order confirmation.
                </p>

                {razorpayConfigured === false && (
                  <div className="flex items-start gap-2.5 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900">
                    <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-semibold">Razorpay API Keys Not Configured</p>
                      <p className="mt-1">
                        Set valid <code className="font-mono">RAZORPAY_KEY_ID</code> and{' '}
                        <code className="font-mono">RAZORPAY_KEY_SECRET</code> in{' '}
                        <code className="font-mono">backend/.env</code> to launch live test-mode
                        Razorpay Checkout. Fake payment success is intentionally disabled.
                      </p>
                    </div>
                  </div>
                )}

                {paymentError && (
                  <div
                    role="alert"
                    className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-xs sm:text-sm text-red-800"
                  >
                    {paymentError}
                  </div>
                )}
              </section>
            </div>

            {/* Right Column: Server-Validated Order Summary */}
            <aside className="lg:col-span-5">
              <div className="rounded-3xl border border-border-subtle bg-warm-white p-6 sm:p-7 space-y-6 sticky top-24">
                <h2 className="font-display text-xl font-semibold text-charcoal">
                  Order Summary
                </h2>

                <ul className="divide-y divide-border-subtle">
                  {cartSummary.items.map((item) => (
                    <li key={item.id} className="flex items-center gap-3.5 py-3.5 first:pt-0">
                      <img
                        src={item.image}
                        alt={item.name}
                        className="h-14 w-14 rounded-xl border border-border-subtle bg-soft-beige object-cover shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <p className="truncate text-sm font-medium text-charcoal">{item.name}</p>
                        <p className="text-xs text-charcoal-muted">
                          Qty {item.quantity}
                          {item.selectedSwatch ? ` • ${item.selectedSwatch}` : ''}
                        </p>
                      </div>
                      <p className="text-sm font-semibold text-charcoal shrink-0">
                        {formatInr(item.lineTotal)}
                      </p>
                    </li>
                  ))}
                </ul>

                <dl className="space-y-2.5 border-t border-border-subtle pt-4 text-sm">
                  <div className="flex justify-between text-charcoal-muted">
                    <dt>Subtotal</dt>
                    <dd className="font-medium text-charcoal">{formatInr(cartSummary.subtotal)}</dd>
                  </div>
                  {cartSummary.discountAmount > 0 && (
                    <div className="flex justify-between text-sage-dark">
                      <dt>Coupon ({cartSummary.appliedCoupon?.code})</dt>
                      <dd className="font-medium">-{formatInr(cartSummary.discountAmount)}</dd>
                    </div>
                  )}
                  <div className="flex justify-between text-charcoal-muted">
                    <dt>Shipping (Demo Policy)</dt>
                    <dd className="font-medium text-charcoal">
                      {cartSummary.shippingFee === 0 ? 'Free' : formatInr(cartSummary.shippingFee)}
                    </dd>
                  </div>
                  <div className="flex justify-between border-t border-border-subtle pt-3 text-base font-semibold text-charcoal">
                    <dt>Server-Verified Total</dt>
                    <dd className="font-display text-lg">{formatInr(cartSummary.totalAmount)}</dd>
                  </div>
                </dl>

                <Button
                  size="lg"
                  isLoading={paying}
                  disabled={!activeAddress || cartSummary.hasStockIssues || razorpayConfigured === false}
                  onClick={handleRazorpayCheckout}
                  leftIcon={
                    razorpayConfigured === false ? (
                      <Lock className="h-4 w-4" />
                    ) : (
                      <CreditCard className="h-4 w-4" />
                    )
                  }
                  className="w-full"
                >
                  Pay {formatInr(cartSummary.totalAmount)} with Razorpay
                </Button>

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
