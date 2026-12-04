import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Check, Printer } from 'lucide-react';

const SHOP_LINKS = [
  { label: 'Shop All Products', to: '/shop' },
  { label: 'Portable Thermal Printers', to: '/category/portable-thermal-printers' },
  { label: 'Mini Bluetooth Printers', to: '/category/mini-bluetooth-printers' },
  { label: 'Label Printers', to: '/category/label-printers' },
  { label: 'Thermal Paper Rolls', to: '/category/thermal-paper-rolls' },
  { label: 'Printer Accessories', to: '/category/printer-accessories' },
];

const SUPPORT_LINKS = [
  { label: 'About Us', to: '/about' },
  { label: 'Contact Us', to: '/contact' },
  { label: 'Track Your Order', to: '/track-order' },
  { label: 'FAQ', to: '/faq' },
  { label: 'My Orders', to: '/orders' },
];

const POLICY_LINKS = [
  { label: 'Privacy Policy', to: '/privacy-policy' },
  { label: 'Terms & Conditions', to: '/terms' },
  { label: 'Return & Refund Policy', to: '/return-policy' },
];

export function Footer() {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  function handleNewsletterSubmit(e: FormEvent) {
    e.preventDefault();
    if (!email.trim()) return;
    setSubscribed(true);
    setEmail('');
  }

  return (
    <footer className="border-t border-border-subtle bg-soft-beige/55 text-charcoal">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          {/* Brand & Newsletter Column */}
          <div className="lg:col-span-4 space-y-5">
            <Link to="/" className="inline-flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-charcoal text-warm-white">
                <Printer className="h-4 w-4" />
              </span>
              <span className="font-display text-lg font-semibold tracking-tight">
                PocketPrint
              </span>
            </Link>

            <p className="max-w-sm text-sm text-charcoal-muted leading-relaxed">
              Print Small. Create Big. Minimalist portable thermal printers, label makers, and
              tactile paper essentials crafted for everyday creation.
            </p>

            <div className="pt-2">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-charcoal">
                Stay in the loop (Demo UI)
              </p>
              <form onSubmit={handleNewsletterSubmit} className="mt-3 flex max-w-sm gap-2">
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (subscribed) setSubscribed(false);
                  }}
                  placeholder="you@example.com"
                  aria-label="Email address for updates"
                  className="flex-1 rounded-full border border-border-subtle bg-warm-white px-4 py-2.5 text-sm text-charcoal placeholder:text-charcoal-muted/65 focus:border-charcoal focus:outline-none"
                />
                <button
                  type="submit"
                  aria-label="Subscribe"
                  className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-charcoal text-warm-white hover:bg-charcoal/90 transition-colors"
                >
                  {subscribed ? <Check className="h-4 w-4 text-sage-green" /> : <ArrowRight className="h-4 w-4" />}
                </button>
              </form>
              {subscribed && (
                <p className="mt-2 text-xs text-sage-dark">
                  Demo preview: newsletter preferences will be wired in later phases.
                </p>
              )}
            </div>
          </div>

          {/* Link Columns */}
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-8">
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-charcoal">
                Shop
              </h3>
              <ul className="mt-4 space-y-2.5">
                {SHOP_LINKS.map((link) => (
                  <li key={link.to}>
                    <Link
                      to={link.to}
                      className="text-sm text-charcoal-muted hover:text-charcoal transition-colors"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-charcoal">
                Support
              </h3>
              <ul className="mt-4 space-y-2.5">
                {SUPPORT_LINKS.map((link) => (
                  <li key={link.to}>
                    <Link
                      to={link.to}
                      className="text-sm text-charcoal-muted hover:text-charcoal transition-colors"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div className="col-span-2 sm:col-span-1">
              <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-charcoal">
                Policies
              </h3>
              <ul className="mt-4 space-y-2.5">
                {POLICY_LINKS.map((link) => (
                  <li key={link.to}>
                    <Link
                      to={link.to}
                      className="text-sm text-charcoal-muted hover:text-charcoal transition-colors"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* Bottom Copyright & Demo Disclaimer */}
        <div className="mt-14 flex flex-col gap-4 border-t border-border-subtle pt-8 text-xs text-charcoal-muted sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} PocketPrint. All rights reserved.</p>
          <p>
            Phase 2 Storefront Preview — Sample product names, prices, and reviews shown are demo placeholders.
          </p>
        </div>
      </div>
    </footer>
  );
}

