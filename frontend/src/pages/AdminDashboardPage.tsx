import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  BarChart3,
  FolderTree,
  LayoutDashboard,
  LogOut,
  Package,
  Printer,
  ShoppingCart,
  Store,
  Tag,
  Users,
} from 'lucide-react';
import { AdminCategoriesTab } from '../components/admin/AdminCategoriesTab';
import { AdminCouponsTab } from '../components/admin/AdminCouponsTab';
import { AdminCustomersTab } from '../components/admin/AdminCustomersTab';
import { AdminOrdersTab } from '../components/admin/AdminOrdersTab';
import { AdminOverviewTab } from '../components/admin/AdminOverviewTab';
import { AdminProductsTab } from '../components/admin/AdminProductsTab';
import { AdminReportsTab } from '../components/admin/AdminReportsTab';
import { Badge } from '../components/ui/Badge';
import { useAuth } from '../context/AuthContext';

type AdminTab =
  | 'overview'
  | 'products'
  | 'categories'
  | 'orders'
  | 'customers'
  | 'coupons'
  | 'reports';

const ADMIN_TABS: { id: AdminTab; label: string; icon: typeof LayoutDashboard }[] = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'products', label: 'Products & Inventory', icon: Package },
  { id: 'categories', label: 'Categories', icon: FolderTree },
  { id: 'orders', label: 'Orders', icon: ShoppingCart },
  { id: 'customers', label: 'Customers', icon: Users },
  { id: 'coupons', label: 'Coupons', icon: Tag },
  { id: 'reports', label: 'Sales Reports', icon: BarChart3 },
];

export function AdminDashboardPage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');

  async function handleSignOut() {
    await logout();
    navigate('/login', { replace: true });
  }

  return (
    <div className="min-h-screen bg-warm-white text-charcoal flex flex-col">
      {/* Admin Top Bar */}
      <header className="sticky top-0 z-30 border-b border-border-subtle bg-charcoal text-warm-white">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-sage-green text-charcoal">
              <Printer className="h-4 w-4" />
            </span>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-display text-base font-semibold tracking-tight">
                  PocketPrint Admin
                </span>
                <Badge variant="sage">Protected</Badge>
              </div>
              <p className="text-[11px] text-warm-white/65 hidden sm:block">
                Signed in as {user?.email}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <Link
              to="/"
              className="inline-flex h-9 items-center gap-1.5 rounded-full border border-warm-white/20 px-3.5 text-xs font-medium text-warm-white hover:bg-warm-white/10 transition-colors"
            >
              <Store className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Storefront</span>
            </Link>
            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex h-9 items-center gap-1.5 rounded-full bg-warm-white/10 px-3.5 text-xs font-medium text-warm-white hover:bg-warm-white/20 transition-colors"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Workspace */}
      <div className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Sidebar Navigation */}
          <aside className="lg:col-span-3">
            <nav
              aria-label="Admin dashboard sections"
              className="flex lg:flex-col gap-1.5 overflow-x-auto pb-2 lg:pb-0 lg:sticky lg:top-24"
            >
              {ADMIN_TABS.map((tab) => {
                const Icon = tab.icon;
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex shrink-0 items-center gap-3 rounded-2xl px-4 py-3 text-xs sm:text-sm font-medium transition-colors ${
                      active
                        ? 'bg-charcoal text-warm-white'
                        : 'bg-soft-beige/45 text-charcoal-muted hover:bg-soft-beige hover:text-charcoal'
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </nav>
          </aside>

          {/* Active Tab Content */}
          <main className="lg:col-span-9 min-w-0">
            {activeTab === 'overview' && <AdminOverviewTab />}
            {activeTab === 'products' && <AdminProductsTab />}
            {activeTab === 'categories' && <AdminCategoriesTab />}
            {activeTab === 'orders' && <AdminOrdersTab />}
            {activeTab === 'customers' && <AdminCustomersTab />}
            {activeTab === 'coupons' && <AdminCouponsTab />}
            {activeTab === 'reports' && <AdminReportsTab />}
          </main>
        </div>
      </div>
    </div>
  );
}

