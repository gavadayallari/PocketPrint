import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  Check,
  Heart,
  KeyRound,
  LogOut,
  MapPin,
  Package,
  Plus,
  ShieldCheck,
  Trash2,
  User,
} from 'lucide-react';
import { Layout } from '../components/layout/Layout';
import { ProductCard } from '../components/product/ProductCard';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { EmptyState } from '../components/ui/EmptyState';
import { useAuth } from '../context/AuthContext';
import { useStorePreview } from '../context/StorePreviewContext';
import {
  addAddressApi,
  changePasswordApi,
  deleteAddressApi,
  updateAddressApi,
  updateProfileApi,
} from '../services/authApi';
import type { AddressInput, UserAddress } from '../types';

type AccountTab = 'profile' | 'addresses' | 'security' | 'wishlist';

const EMPTY_ADDRESS: AddressInput = {
  label: 'Home',
  fullName: '',
  phone: '',
  line1: '',
  line2: '',
  city: '',
  state: '',
  postalCode: '',
  country: 'India',
  isDefault: false,
};

export function AccountPage() {
  const { user, setUser, logout } = useAuth();
  const { wishlistIds, wishlistProducts, addToBag, toggleWishlist, isInBag } = useStorePreview();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const initialTabParam = searchParams.get('tab');
  const resolvedTab: AccountTab =
    initialTabParam === 'addresses' ||
    initialTabParam === 'security' ||
    initialTabParam === 'wishlist'
      ? initialTabParam
      : 'profile';

  const [activeTab, setActiveTab] = useState<AccountTab>(resolvedTab);

  // Profile form state
  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileMessage, setProfileMessage] = useState<string | null>(null);
  const [profileError, setProfileError] = useState<string | null>(null);

  // Password form state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [passwordSaving, setPasswordSaving] = useState(false);
  const [passwordMessage, setPasswordMessage] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);

  // Address form state
  const [addressFormOpen, setAddressFormOpen] = useState(false);
  const [editingAddressId, setEditingAddressId] = useState<string | null>(null);
  const [addressForm, setAddressForm] = useState<AddressInput>(EMPTY_ADDRESS);
  const [addressSaving, setAddressSaving] = useState(false);
  const [addressError, setAddressError] = useState<string | null>(null);

  useEffect(() => {
    setActiveTab(resolvedTab);
  }, [resolvedTab]);

  useEffect(() => {
    if (user) {
      setName(user.name);
      setPhone(user.phone || '');
    }
  }, [user]);

  if (!user) return null;

  function selectTab(tab: AccountTab) {
    setActiveTab(tab);
    setSearchParams(tab === 'profile' ? {} : { tab }, { replace: true });
  }

  async function handleProfileSubmit(e: FormEvent) {
    e.preventDefault();
    setProfileMessage(null);
    setProfileError(null);

    try {
      setProfileSaving(true);
      const updated = await updateProfileApi({ name: name.trim(), phone: phone.trim() });
      setUser(updated);
      setProfileMessage('Profile details updated.');
    } catch (err) {
      setProfileError(err instanceof Error ? err.message : 'Unable to update profile.');
    } finally {
      setProfileSaving(false);
    }
  }

  async function handlePasswordSubmit(e: FormEvent) {
    e.preventDefault();
    setPasswordMessage(null);
    setPasswordError(null);

    if (newPassword.length < 8) {
      setPasswordError('New password must be at least 8 characters.');
      return;
    }

    if (newPassword !== confirmNewPassword) {
      setPasswordError('New passwords do not match.');
      return;
    }

    try {
      setPasswordSaving(true);
      await changePasswordApi({ currentPassword, newPassword });
      setCurrentPassword('');
      setNewPassword('');
      setConfirmNewPassword('');
      setPasswordMessage('Password changed successfully.');
    } catch (err) {
      setPasswordError(err instanceof Error ? err.message : 'Unable to update password.');
    } finally {
      setPasswordSaving(false);
    }
  }

  function openNewAddressForm() {
    setEditingAddressId(null);
    setAddressError(null);
    setAddressForm({
      ...EMPTY_ADDRESS,
      fullName: user?.name || '',
      phone: user?.phone || '',
      isDefault: (user?.addresses.length ?? 0) === 0,
    });
    setAddressFormOpen(true);
  }

  function openEditAddressForm(addr: UserAddress) {
    setEditingAddressId(addr._id);
    setAddressError(null);
    setAddressForm({
      label: addr.label,
      fullName: addr.fullName,
      phone: addr.phone,
      line1: addr.line1,
      line2: addr.line2 || '',
      city: addr.city,
      state: addr.state,
      postalCode: addr.postalCode,
      country: addr.country || 'India',
      isDefault: addr.isDefault,
    });
    setAddressFormOpen(true);
  }

  async function handleAddressSubmit(e: FormEvent) {
    e.preventDefault();
    setAddressError(null);

    try {
      setAddressSaving(true);
      const updated = editingAddressId
        ? await updateAddressApi(editingAddressId, addressForm)
        : await addAddressApi(addressForm);
      setUser(updated);
      setAddressFormOpen(false);
      setEditingAddressId(null);
    } catch (err) {
      setAddressError(err instanceof Error ? err.message : 'Unable to save address.');
    } finally {
      setAddressSaving(false);
    }
  }

  async function handleDeleteAddress(addressId: string) {
    try {
      const updated = await deleteAddressApi(addressId);
      setUser(updated);
    } catch (err) {
      setAddressError(err instanceof Error ? err.message : 'Unable to delete address.');
    }
  }

  async function handleSignOut() {
    await logout();
    navigate('/', { replace: true });
  }

  return (
    <Layout>
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        {/* Top Account Banner */}
        <div className="flex flex-col gap-6 border-b border-border-subtle pb-8 md:flex-row md:items-end md:justify-between">
          <div>
            <div className="flex items-center gap-2.5 mb-3">
              <Badge variant="sage">My Account</Badge>
              {user.role === 'admin' && <Badge variant="charcoal">Admin Role</Badge>}
            </div>
            <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-charcoal">
              Hello, {user.name}
            </h1>
            <p className="mt-1.5 text-sm text-charcoal-muted">{user.email}</p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link to="/orders">
              <Button variant="secondary" size="sm" leftIcon={<Package className="h-4 w-4" />}>
                My Orders
              </Button>
            </Link>
            <Button
              variant="outline"
              size="sm"
              onClick={handleSignOut}
              leftIcon={<LogOut className="h-4 w-4" />}
            >
              Sign Out
            </Button>
          </div>
        </div>

        {/* Account Navigation + Panels */}
        <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Sidebar Tabs */}
          <aside className="lg:col-span-3 space-y-2">
            {(
              [
                { id: 'profile', label: 'Profile Details', icon: User },
                { id: 'addresses', label: `Addresses (${user.addresses.length})`, icon: MapPin },
                { id: 'security', label: 'Password & Security', icon: KeyRound },
                { id: 'wishlist', label: `Wishlist (${wishlistIds.length})`, icon: Heart },
              ] as const
            ).map((tab) => {
              const Icon = tab.icon;
              const isSelected = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => selectTab(tab.id)}
                  className={`flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium transition-colors ${
                    isSelected
                      ? 'bg-charcoal text-warm-white'
                      : 'bg-soft-beige/45 text-charcoal-muted hover:bg-soft-beige hover:text-charcoal'
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </aside>

          {/* Main Tab Content */}
          <div className="lg:col-span-9">
            {activeTab === 'profile' && (
              <div className="rounded-3xl border border-border-subtle bg-warm-white p-6 sm:p-8">
                <h2 className="font-display text-xl font-semibold text-charcoal">
                  Profile Information
                </h2>
                <p className="mt-1 text-sm text-charcoal-muted">
                  Keep your contact name and phone number up to date for deliveries.
                </p>

                {profileMessage && (
                  <div className="mt-5 flex items-center gap-2 rounded-2xl bg-sage-green/40 px-4 py-3 text-xs sm:text-sm text-charcoal">
                    <Check className="h-4 w-4 shrink-0" />
                    <span>{profileMessage}</span>
                  </div>
                )}
                {profileError && (
                  <div className="mt-5 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-xs sm:text-sm text-red-800">
                    {profileError}
                  </div>
                )}

                <form onSubmit={handleProfileSubmit} className="mt-6 space-y-5 max-w-lg">
                  <div>
                    <label htmlFor="acc-name" className="block text-xs font-semibold uppercase tracking-wider text-charcoal">
                      Full Name
                    </label>
                    <input
                      id="acc-name"
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="mt-2 h-11 w-full rounded-2xl border border-border-subtle bg-soft-beige/25 px-4 text-sm text-charcoal focus:border-charcoal focus:bg-warm-white focus:outline-none"
                    />
                  </div>

                  <div>
                    <label htmlFor="acc-email" className="block text-xs font-semibold uppercase tracking-wider text-charcoal">
                      Email Address
                    </label>
                    <input
                      id="acc-email"
                      type="email"
                      disabled
                      value={user.email}
                      className="mt-2 h-11 w-full rounded-2xl border border-border-subtle bg-soft-beige/60 px-4 text-sm text-charcoal-muted cursor-not-allowed"
                    />
                  </div>

                  <div>
                    <label htmlFor="acc-phone" className="block text-xs font-semibold uppercase tracking-wider text-charcoal">
                      Phone Number
                    </label>
                    <input
                      id="acc-phone"
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+91 98765 43210"
                      className="mt-2 h-11 w-full rounded-2xl border border-border-subtle bg-soft-beige/25 px-4 text-sm text-charcoal focus:border-charcoal focus:bg-warm-white focus:outline-none"
                    />
                  </div>

                  <Button type="submit" isLoading={profileSaving}>
                    Save Changes
                  </Button>
                </form>
              </div>
            )}

            {activeTab === 'addresses' && (
              <div className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-border-subtle bg-warm-white p-6 sm:p-8">
                  <div>
                    <h2 className="font-display text-xl font-semibold text-charcoal">
                      Saved Shipping Addresses
                    </h2>
                    <p className="mt-1 text-sm text-charcoal-muted">
                      Manage delivery destinations for faster checkout.
                    </p>
                  </div>
                  <Button
                    size="sm"
                    onClick={openNewAddressForm}
                    leftIcon={<Plus className="h-4 w-4" />}
                  >
                    Add Address
                  </Button>
                </div>

                {addressError && (
                  <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-xs sm:text-sm text-red-800">
                    {addressError}
                  </div>
                )}

                {addressFormOpen && (
                  <form
                    onSubmit={handleAddressSubmit}
                    className="rounded-3xl border border-charcoal/20 bg-soft-beige/40 p-6 sm:p-8 space-y-4"
                  >
                    <h3 className="font-display text-lg font-semibold text-charcoal">
                      {editingAddressId ? 'Edit Address' : 'New Shipping Address'}
                    </h3>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <label className="block text-xs font-semibold uppercase tracking-wider text-charcoal">
                          Label
                        </label>
                        <input
                          type="text"
                          required
                          value={addressForm.label}
                          onChange={(e) => setAddressForm({ ...addressForm, label: e.target.value })}
                          placeholder="Home / Studio"
                          className="mt-1.5 h-11 w-full rounded-2xl border border-border-subtle bg-warm-white px-4 text-sm focus:border-charcoal focus:outline-none"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold uppercase tracking-wider text-charcoal">
                          Recipient Name
                        </label>
                        <input
                          type="text"
                          required
                          value={addressForm.fullName}
                          onChange={(e) =>
                            setAddressForm({ ...addressForm, fullName: e.target.value })
                          }
                          className="mt-1.5 h-11 w-full rounded-2xl border border-border-subtle bg-warm-white px-4 text-sm focus:border-charcoal focus:outline-none"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold uppercase tracking-wider text-charcoal">
                          Phone
                        </label>
                        <input
                          type="tel"
                          required
                          value={addressForm.phone}
                          onChange={(e) => setAddressForm({ ...addressForm, phone: e.target.value })}
                          className="mt-1.5 h-11 w-full rounded-2xl border border-border-subtle bg-warm-white px-4 text-sm focus:border-charcoal focus:outline-none"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold uppercase tracking-wider text-charcoal">
                          Postal Code
                        </label>
                        <input
                          type="text"
                          required
                          value={addressForm.postalCode}
                          onChange={(e) =>
                            setAddressForm({ ...addressForm, postalCode: e.target.value })
                          }
                          className="mt-1.5 h-11 w-full rounded-2xl border border-border-subtle bg-warm-white px-4 text-sm focus:border-charcoal focus:outline-none"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-charcoal">
                        Address Line 1
                      </label>
                      <input
                        type="text"
                        required
                        value={addressForm.line1}
                        onChange={(e) => setAddressForm({ ...addressForm, line1: e.target.value })}
                        placeholder="House / Flat, Street"
                        className="mt-1.5 h-11 w-full rounded-2xl border border-border-subtle bg-warm-white px-4 text-sm focus:border-charcoal focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-charcoal">
                        Address Line 2 (Optional)
                      </label>
                      <input
                        type="text"
                        value={addressForm.line2}
                        onChange={(e) => setAddressForm({ ...addressForm, line2: e.target.value })}
                        placeholder="Landmark, Area"
                        className="mt-1.5 h-11 w-full rounded-2xl border border-border-subtle bg-warm-white px-4 text-sm focus:border-charcoal focus:outline-none"
                      />
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <label className="block text-xs font-semibold uppercase tracking-wider text-charcoal">
                          City
                        </label>
                        <input
                          type="text"
                          required
                          value={addressForm.city}
                          onChange={(e) => setAddressForm({ ...addressForm, city: e.target.value })}
                          className="mt-1.5 h-11 w-full rounded-2xl border border-border-subtle bg-warm-white px-4 text-sm focus:border-charcoal focus:outline-none"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold uppercase tracking-wider text-charcoal">
                          State
                        </label>
                        <input
                          type="text"
                          required
                          value={addressForm.state}
                          onChange={(e) => setAddressForm({ ...addressForm, state: e.target.value })}
                          className="mt-1.5 h-11 w-full rounded-2xl border border-border-subtle bg-warm-white px-4 text-sm focus:border-charcoal focus:outline-none"
                        />
                      </div>
                    </div>

                    <label className="flex items-center gap-2.5 text-sm text-charcoal">
                      <input
                        type="checkbox"
                        checked={Boolean(addressForm.isDefault)}
                        onChange={(e) =>
                          setAddressForm({ ...addressForm, isDefault: e.target.checked })
                        }
                        className="h-4 w-4 accent-charcoal"
                      />
                      <span>Set as default shipping address</span>
                    </label>

                    <div className="flex flex-wrap gap-3 pt-2">
                      <Button type="submit" isLoading={addressSaving}>
                        {editingAddressId ? 'Update Address' : 'Save Address'}
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        onClick={() => setAddressFormOpen(false)}
                      >
                        Cancel
                      </Button>
                    </div>
                  </form>
                )}

                {user.addresses.length === 0 && !addressFormOpen ? (
                  <EmptyState
                    title="No saved addresses yet"
                    description="Add a delivery address now so checkout is effortless later."
                    actionLabel="Add your first address"
                    onAction={openNewAddressForm}
                  />
                ) : (
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    {user.addresses.map((addr) => (
                      <div
                        key={addr._id}
                        className="flex flex-col justify-between rounded-3xl border border-border-subtle bg-warm-white p-6"
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2 mb-3">
                            <span className="font-display text-sm font-semibold text-charcoal">
                              {addr.label}
                            </span>
                            {addr.isDefault && <Badge variant="sage">Default</Badge>}
                          </div>
                          <p className="text-sm font-medium text-charcoal">{addr.fullName}</p>
                          <p className="mt-1 text-xs sm:text-sm text-charcoal-muted">
                            {addr.line1}
                            {addr.line2 ? `, ${addr.line2}` : ''}
                          </p>
                          <p className="text-xs sm:text-sm text-charcoal-muted">
                            {addr.city}, {addr.state} {addr.postalCode}
                          </p>
                          <p className="mt-2 text-xs text-charcoal-muted">Phone: {addr.phone}</p>
                        </div>

                        <div className="mt-5 flex items-center gap-3 border-t border-border-subtle pt-4">
                          <button
                            type="button"
                            onClick={() => openEditAddressForm(addr)}
                            className="text-xs font-medium text-charcoal hover:underline"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteAddress(addr._id)}
                            className="inline-flex items-center gap-1 text-xs font-medium text-red-700 hover:underline ml-auto"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            Remove
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {activeTab === 'security' && (
              <div className="rounded-3xl border border-border-subtle bg-warm-white p-6 sm:p-8">
                <div className="flex items-center gap-2.5">
                  <ShieldCheck className="h-5 w-5 text-sage-dark" />
                  <h2 className="font-display text-xl font-semibold text-charcoal">
                    Password &amp; Security
                  </h2>
                </div>
                <p className="mt-1 text-sm text-charcoal-muted">
                  Update your password. Passwords are hashed server-side using bcrypt.
                </p>

                {passwordMessage && (
                  <div className="mt-5 flex items-center gap-2 rounded-2xl bg-sage-green/40 px-4 py-3 text-xs sm:text-sm text-charcoal">
                    <Check className="h-4 w-4 shrink-0" />
                    <span>{passwordMessage}</span>
                  </div>
                )}
                {passwordError && (
                  <div className="mt-5 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-xs sm:text-sm text-red-800">
                    {passwordError}
                  </div>
                )}

                <form onSubmit={handlePasswordSubmit} className="mt-6 space-y-4 max-w-md">
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-charcoal">
                      Current Password
                    </label>
                    <input
                      type="password"
                      required
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                      className="mt-1.5 h-11 w-full rounded-2xl border border-border-subtle bg-soft-beige/25 px-4 text-sm focus:border-charcoal focus:bg-warm-white focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-charcoal">
                      New Password (Min 8 characters)
                    </label>
                    <input
                      type="password"
                      required
                      minLength={8}
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      className="mt-1.5 h-11 w-full rounded-2xl border border-border-subtle bg-soft-beige/25 px-4 text-sm focus:border-charcoal focus:bg-warm-white focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-charcoal">
                      Confirm New Password
                    </label>
                    <input
                      type="password"
                      required
                      minLength={8}
                      value={confirmNewPassword}
                      onChange={(e) => setConfirmNewPassword(e.target.value)}
                      className="mt-1.5 h-11 w-full rounded-2xl border border-border-subtle bg-soft-beige/25 px-4 text-sm focus:border-charcoal focus:bg-warm-white focus:outline-none"
                    />
                  </div>

                  <Button type="submit" isLoading={passwordSaving}>
                    Update Password
                  </Button>
                </form>
              </div>
            )}

            {activeTab === 'wishlist' && (
              <div className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-border-subtle bg-warm-white p-6 sm:p-8">
                  <div>
                    <h2 className="font-display text-xl font-semibold text-charcoal">
                      Saved Wishlist
                    </h2>
                    <p className="mt-1 text-sm text-charcoal-muted">
                      Your saved PocketPrint items synced to your account ({wishlistProducts.length}).
                    </p>
                  </div>
                  <Link to="/shop">
                    <Button variant="secondary" size="sm">
                      Browse Catalog
                    </Button>
                  </Link>
                </div>

                {wishlistProducts.length === 0 ? (
                  <EmptyState
                    title="Your wishlist is empty"
                    description="Save portable printers, label makers, or thermal rolls while browsing."
                    icon={<Heart className="h-5 w-5" />}
                    actionLabel="Explore Shop"
                    onAction={() => navigate('/shop')}
                  />
                ) : (
                  <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                    {wishlistProducts.map((product) => (
                      <ProductCard
                        key={product.id}
                        product={product}
                        isWishlisted
                        isAddedToBag={isInBag(product.id)}
                        onToggleWishlist={toggleWishlist}
                        onAddToBag={(item) => addToBag(item, 1, item.swatches?.[0]?.name)}
                      />
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
}

