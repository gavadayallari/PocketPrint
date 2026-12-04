import { useState } from 'react';
import { ChevronDown, Info } from 'lucide-react';
import { Layout } from '../components/layout/Layout';
import { Badge } from '../components/ui/Badge';

interface FaqItem {
  category: 'Hardware' | 'Paper & Refills' | 'Orders & Payments';
  question: string;
  answer: string;
}

const TEMPLATE_FAQS: FaqItem[] = [
  {
    category: 'Hardware',
    question: 'Do PocketPrint thermal printers require ink cartridges?',
    answer:
      'No. Direct thermal printing uses heat-sensitive thermal paper rolls, eliminating ink or toner replacements.',
  },
  {
    category: 'Hardware',
    question: 'Which devices can connect to PocketPrint printers?',
    answer:
      'PocketPrint portable and mini Bluetooth printers are designed for wireless mobile pairing. Final OS and companion app compatibility details should be verified against your production hardware model before launch.',
  },
  {
    category: 'Paper & Refills',
    question: 'What kind of thermal paper rolls are supported?',
    answer:
      'Use official PocketPrint standard thermal rolls or adhesive sticker rolls matching your specific printer model width.',
  },
  {
    category: 'Orders & Payments',
    question: 'How are payments verified at checkout?',
    answer:
      'All order totals, coupon discounts, and shipping charges are calculated on the server and verified via Razorpay HMAC-SHA256 signature verification.',
  },
  {
    category: 'Orders & Payments',
    question: 'How can I track or cancel an order?',
    answer:
      'Visit Track Order with your order number and email, or manage eligible orders directly inside My Orders after signing in. Final shipping timelines and return windows should be updated to match your store policy.',
  },
];

export function FaqPage() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <Layout>
      <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
        <div className="text-center max-w-2xl mx-auto">
          <Badge variant="sage" className="mb-3">
            Help Center
          </Badge>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-charcoal">
            Frequently Asked Questions
          </h1>
          <p className="mt-3 text-sm sm:text-base text-charcoal-muted">
            Common questions about inkless thermal printing, paper media, and order tracking.
          </p>
        </div>

        <div className="mt-6 flex items-center gap-2.5 rounded-2xl border border-border-subtle bg-soft-beige/45 px-4 py-3 text-xs text-charcoal-muted">
          <Info className="h-4 w-4 shrink-0 text-sage-dark" />
          <span>
            <strong className="font-medium text-charcoal">Template Notice:</strong> Replace
            general hardware/order answers below with verified brand specifications and support
            commitments prior to production launch.
          </span>
        </div>

        <div className="mt-8 space-y-3">
          {TEMPLATE_FAQS.map((item, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div
                key={item.question}
                className="overflow-hidden rounded-3xl border border-border-subtle bg-warm-white"
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenIndex(isOpen ? null : idx)}
                  className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left"
                >
                  <div>
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-sage-dark">
                      {item.category}
                    </span>
                    <h2 className="mt-1 font-display text-base sm:text-lg font-semibold text-charcoal">
                      {item.question}
                    </h2>
                  </div>
                  <ChevronDown
                    className={`h-5 w-5 shrink-0 text-charcoal-muted transition-transform duration-200 ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {isOpen && (
                  <div className="border-t border-border-subtle/70 px-6 py-4 text-sm text-charcoal-muted leading-relaxed">
                    {item.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </Layout>
  );
}

