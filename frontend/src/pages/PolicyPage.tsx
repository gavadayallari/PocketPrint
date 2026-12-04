import { Info } from 'lucide-react';
import { Layout } from '../components/layout/Layout';
import { Badge } from '../components/ui/Badge';

type PolicyType = 'privacy' | 'terms' | 'returns';

interface PolicySection {
  heading: string;
  body: string;
}

const POLICY_CONTENT: Record<
  PolicyType,
  { title: string; subtitle: string; sections: PolicySection[] }
> = {
  privacy: {
    title: 'Privacy Policy',
    subtitle: 'Template structure outlining how PocketPrint handles account and order information.',
    sections: [
      {
        heading: '1. Information Collected',
        body: '[Customize before launch] Account registration details (name, email, phone), saved shipping addresses, and order history required to fulfill purchases.',
      },
      {
        heading: '2. Payment Security',
        body: 'Online payments are processed through Razorpay Checkout. PocketPrint does not store raw card numbers or UPI PINs on application servers.',
      },
      {
        heading: '3. Authentication Cookies',
        body: 'Signed-in sessions use secure HttpOnly cookies to authenticate API requests and protect customer accounts.',
      },
      {
        heading: '4. Contact & Data Requests',
        body: '[Insert verified privacy contact email and statutory business entity details before publishing.]',
      },
    ],
  },
  terms: {
    title: 'Terms & Conditions',
    subtitle: 'Template storefront terms governing account usage, orders, and pricing.',
    sections: [
      {
        heading: '1. Storefront Usage',
        body: '[Customize before launch] By accessing PocketPrint and placing an order, you agree to provide accurate contact and delivery information.',
      },
      {
        heading: '2. Server-Validated Pricing & Inventory',
        body: 'All product prices, promotional coupon discounts, and shipping fees are calculated and verified on the server at checkout.',
      },
      {
        heading: '3. Order Cancellation & Fulfillment',
        body: '[Insert verified dispatch, warranty, and governing law clauses approved by your legal counsel before launch.]',
      },
    ],
  },
  returns: {
    title: 'Return & Refund Policy',
    subtitle: 'Template return and refund policy placeholders awaiting verified business terms.',
    sections: [
      {
        heading: '1. Eligibility Window',
        body: '[Insert verified return window, condition requirements, and non-returnable consumables rules before launch.]',
      },
      {
        heading: '2. Initiating a Return or Cancellation',
        body: 'Eligible unshipped orders may be cancelled from My Orders. Post-delivery return instructions should be added here with your verified support channel.',
      },
      {
        heading: '3. Refund Timelines',
        body: '[Insert verified Razorpay refund processing timelines and bank settlement notes before launch.]',
      },
    ],
  },
};

export function PolicyPage({ type }: { type: PolicyType }) {
  const content = POLICY_CONTENT[type];

  return (
    <Layout>
      <article className="mx-auto max-w-3xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
        <Badge variant="sage" className="mb-3">
          Store Policy Template
        </Badge>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-charcoal">
          {content.title}
        </h1>
        <p className="mt-2.5 text-sm sm:text-base text-charcoal-muted">{content.subtitle}</p>

        <div className="mt-6 flex items-start gap-2.5 rounded-2xl border border-border-subtle bg-soft-beige/45 px-4 py-3 text-xs text-charcoal-muted">
          <Info className="h-4 w-4 shrink-0 text-sage-dark mt-0.5" />
          <span>
            <strong className="font-medium text-charcoal">Legal Placeholder Notice:</strong>{' '}
            This page provides structured policy sections without inventing binding legal terms.
            Replace bracketed placeholders with verified PocketPrint business policies prior to
            public launch.
          </span>
        </div>

        <div className="mt-10 space-y-6">
          {content.sections.map((section) => (
            <section
              key={section.heading}
              className="rounded-3xl border border-border-subtle bg-warm-white p-6 sm:p-7"
            >
              <h2 className="font-display text-lg font-semibold text-charcoal">
                {section.heading}
              </h2>
              <p className="mt-2.5 text-sm text-charcoal-muted leading-relaxed">{section.body}</p>
            </section>
          ))}
        </div>
      </article>
    </Layout>
  );
}

