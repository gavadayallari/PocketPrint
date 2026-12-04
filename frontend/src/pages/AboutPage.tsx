import { Link } from 'react-router-dom';
import { ArrowRight, Feather, Layers, Printer, Sparkles } from 'lucide-react';
import { Layout } from '../components/layout/Layout';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';

export function AboutPage() {
  return (
    <Layout>
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
          <div className="lg:col-span-6 space-y-6">
            <Badge variant="sage">
              <Sparkles className="h-3.5 w-3.5" />
              About PocketPrint
            </Badge>
            <h1 className="font-display text-4xl sm:text-5xl font-semibold tracking-tight text-charcoal leading-[1.08]">
              Print Small.
              <span className="block text-charcoal-muted">Create Big.</span>
            </h1>
            <p className="text-base text-charcoal-muted leading-relaxed">
              PocketPrint is a direct-to-consumer hardware and paper brand focused on compact
              portable thermal printers, mini Bluetooth companions, label printers, and clean
              thermal paper essentials.
            </p>
            <p className="text-sm text-charcoal-muted leading-relaxed">
              Every product in the lineup is designed around inkless thermal clarity, quiet
              industrial styling, and effortless portability for students, independent studios,
              and everyday organizers.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link to="/shop">
                <Button size="lg" rightIcon={<ArrowRight className="h-4 w-4" />}>
                  Explore Collection
                </Button>
              </Link>
              <Link to="/contact">
                <Button variant="outline" size="lg">
                  Contact Us
                </Button>
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="overflow-hidden rounded-[2rem] border border-border-subtle bg-soft-beige/60 shadow-(--shadow-soft)">
              <img
                src="/images/hero-printer.jpg"
                alt="PocketPrint portable thermal printer"
                className="aspect-[4/3.4] w-full object-cover"
              />
            </div>
          </div>
        </div>

        <div className="mt-20 grid grid-cols-1 gap-6 md:grid-cols-3">
          <div className="rounded-3xl border border-border-subtle bg-warm-white p-7">
            <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-2xl bg-sage-green/45 text-charcoal">
              <Printer className="h-5 w-5" />
            </div>
            <h2 className="font-display text-lg font-semibold text-charcoal">
              Inkless Simplicity
            </h2>
            <p className="mt-2 text-sm text-charcoal-muted leading-relaxed">
              Direct thermal printing removes ink cartridges and toner refills from daily creative
              and organizational workflows.
            </p>
          </div>

          <div className="rounded-3xl border border-border-subtle bg-warm-white p-7">
            <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-2xl bg-soft-beige text-charcoal">
              <Feather className="h-5 w-5" />
            </div>
            <h2 className="font-display text-lg font-semibold text-charcoal">
              Tactile Aesthetics
            </h2>
            <p className="mt-2 text-sm text-charcoal-muted leading-relaxed">
              Crafted in calm Warm White, Charcoal, and Sage Green tones that blend naturally into
              modern workspaces and travel kits.
            </p>
          </div>

          <div className="rounded-3xl border border-border-subtle bg-warm-white p-7">
            <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-2xl bg-sage-green/45 text-charcoal">
              <Layers className="h-5 w-5" />
            </div>
            <h2 className="font-display text-lg font-semibold text-charcoal">
              Built for Creators
            </h2>
            <p className="mt-2 text-sm text-charcoal-muted leading-relaxed">
              Whether labeling small-batch parcels or printing study notes, our hardware and paper
              rolls keep everyday ideas tangible.
            </p>
          </div>
        </div>
      </section>
    </Layout>
  );
}

