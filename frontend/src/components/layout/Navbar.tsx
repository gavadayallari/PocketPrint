import { useState, type FormEvent } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Heart,
  Menu,
  Printer,
  Search,
  ShoppingBag,
  User,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

interface NavbarProps {
  cartCount?: number;
  wishlistCount?: number;
}

const NAV_LINKS = [
  { label: 'Shop All', to: '/shop' },
  { label: 'Portable Thermal', to: '/category/portable-thermal-printers' },
  { label: 'Mini Bluetooth', to: '/category/mini-bluetooth-printers' },
  { label: 'Label Printers', to: '/category/label-printers' },
  { label: 'Paper & Accessories', to: '/category/thermal-paper-rolls' },
  { label: 'About', to: '/about' },
];

export function Navbar({ cartCount = 0, wishlistCount = 0 }: NavbarProps) {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const navigate = useNavigate();

  const firstName = user?.name.split(' ')[0] || '';

  function handleSearchSubmit(e: FormEvent) {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    if (!trimmed) return;
    setSearchOpen(false);
    setMobileMenuOpen(false);
    navigate(`/search?q=${encodeURIComponent(trimmed)}`);
  }

  return (
    <header className="sticky top-0 z-40 border-b border-border-subtle/80 bg-warm-white/85 backdrop-blur-md">
      <nav
        aria-label="Main navigation"
        className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8"
      >
        {/* Brand Wordmark */}
        <Link
          to="/"
          className="flex items-center gap-2.5 text-charcoal group focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-charcoal rounded-lg"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-charcoal text-warm-white transition-transform duration-200 group-hover:scale-105">
            <Printer className="h-4 w-4" />
          </span>
          <span className="font-display text-lg font-semibold tracking-tight text-charcoal">
            PocketPrint
          </span>
        </Link>

        {/* Desktop Nav Links */}
        <ul className="hidden lg:flex items-center gap-7">
          {NAV_LINKS.map((item) => (
            <li key={item.to}>
              <NavLink
                to={item.to}
                className={({ isActive }) =>
                  `text-sm font-medium transition-colors duration-200 ${
                    isActive
                      ? 'text-charcoal underline underline-offset-8 decoration-sage-dark decoration-2'
                      : 'text-charcoal-muted hover:text-charcoal'
                  }`
                }
              >
                {item.label}
              </NavLink>
            </li>
          ))}
        </ul>

        {/* Right Utility Actions */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={() => setSearchOpen((prev) => !prev)}
            aria-label="Toggle product search"
            aria-expanded={searchOpen}
            className="flex h-10 w-10 items-center justify-center rounded-full text-charcoal hover:bg-soft-beige transition-colors"
          >
            <Search className="h-[18px] w-[18px]" />
          </button>

          {isAdmin && (
            <Link
              to="/admin"
              className="hidden sm:inline-flex h-9 items-center rounded-full bg-sage-green/60 px-3 text-xs font-semibold text-charcoal hover:bg-sage-green transition-colors"
            >
              Admin
            </Link>
          )}

          <Link
            to={isAuthenticated ? '/account' : '/login'}
            aria-label={isAuthenticated ? 'My account' : 'Sign in'}
            className="hidden sm:inline-flex h-10 items-center gap-2 rounded-full px-3 text-xs font-medium text-charcoal hover:bg-soft-beige transition-colors"
          >
            <User className="h-[18px] w-[18px]" />
            <span>{isAuthenticated ? firstName : 'Sign in'}</span>
          </Link>

          <Link
            to="/account?tab=wishlist"
            aria-label="Wishlist"
            className="relative flex h-10 w-10 items-center justify-center rounded-full text-charcoal hover:bg-soft-beige transition-colors"
          >
            <Heart className="h-[18px] w-[18px]" />
            {wishlistCount > 0 && (
              <span className="absolute right-1.5 top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-sage-green px-1 text-[10px] font-semibold text-charcoal">
                {wishlistCount}
              </span>
            )}
          </Link>

          <Link
            to="/cart"
            aria-label="Shopping cart"
            className="relative flex h-10 items-center gap-2 rounded-full bg-soft-beige/80 px-3.5 text-sm font-medium text-charcoal hover:bg-soft-beige transition-colors"
          >
            <ShoppingBag className="h-4 w-4" />
            <span className="hidden sm:inline">Bag</span>
            <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-charcoal px-1.5 text-[11px] font-semibold text-warm-white">
              {cartCount}
            </span>
          </Link>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileMenuOpen}
            className="flex lg:hidden h-10 w-10 items-center justify-center rounded-full text-charcoal hover:bg-soft-beige transition-colors"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </nav>

      {/* Expandable Search Bar */}
      {searchOpen && (
        <div className="border-t border-border-subtle bg-warm-white px-4 py-3.5 sm:px-6 lg:px-8">
          <form
            onSubmit={handleSearchSubmit}
            className="mx-auto flex max-w-3xl items-center gap-3 rounded-full border border-border-subtle bg-soft-beige/50 px-4 py-2 focus-within:border-charcoal transition-colors"
          >
            <Search className="h-4 w-4 text-charcoal-muted shrink-0" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search portable printers, label makers, thermal rolls..."
              autoFocus
              className="w-full bg-transparent text-sm text-charcoal placeholder:text-charcoal-muted/70 focus:outline-none"
            />
            <button
              type="submit"
              className="rounded-full bg-charcoal px-4 py-1.5 text-xs font-medium text-warm-white hover:bg-charcoal/90 transition-colors"
            >
              Search
            </button>
          </form>
        </div>
      )}

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-border-subtle bg-warm-white px-4 py-5 sm:px-6">
          <ul className="space-y-1">
            {NAV_LINKS.map((item) => (
              <li key={item.to}>
                <NavLink
                  to={item.to}
                  onClick={() => setMobileMenuOpen(false)}
                  className={({ isActive }) =>
                    `block rounded-2xl px-4 py-3 text-sm font-medium transition-colors ${
                      isActive
                        ? 'bg-soft-beige text-charcoal'
                        : 'text-charcoal-muted hover:bg-soft-beige/60 hover:text-charcoal'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              </li>
            ))}
          </ul>

          <div className="mt-4 pt-4 border-t border-border-subtle flex items-center gap-3">
            {isAuthenticated ? (
              <>
                <Link
                  to="/account"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex-1 rounded-full bg-charcoal py-2.5 text-center text-sm font-medium text-warm-white hover:bg-charcoal/90 transition-colors"
                >
                  My Account
                </Link>
                <button
                  type="button"
                  onClick={async () => {
                    await logout();
                    setMobileMenuOpen(false);
                    navigate('/');
                  }}
                  className="flex-1 rounded-full border border-charcoal/25 py-2.5 text-center text-sm font-medium text-charcoal hover:bg-soft-beige transition-colors"
                >
                  Sign out
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex-1 rounded-full border border-charcoal/25 py-2.5 text-center text-sm font-medium text-charcoal hover:bg-soft-beige transition-colors"
                >
                  Sign in
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex-1 rounded-full bg-charcoal py-2.5 text-center text-sm font-medium text-warm-white hover:bg-charcoal/90 transition-colors"
                >
                  Create Account
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}

