import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Bluetooth,
  CheckCircle2,
  Feather,
  Info,
  Layers,
  Quote,
  Server,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { Layout } from '../components/layout/Layout';
import { CategoryCard } from '../components/product/CategoryCard';
import { ProductCard } from '../components/product/ProductCard';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { EmptyState } from '../components/ui/EmptyState';
import { ErrorState } from '../components/ui/ErrorState';
import { SectionHeading } from '../components/ui/SectionHeading';
import { SkeletonCard } from '../components/ui/SkeletonCard';
import { useStorePreview } from '../context/StorePreviewContext';
import { DEMO_TESTIMONIALS, DEMO_WORKFLOW_STORIES } from '../data/demoCatalog';
import { apiFetch } from '../services/api';
import { fetchCategories, fetchProducts } from '../services/catalogApi';
import type { CategoryItem, CategorySlug, HealthResponse, Product } from '../types';

type ShowcaseFilter = 'all' | 'printers' | 'paper' | 'accessories';

const FILTER_TABS: { id: ShowcaseFilter; label: string }[] = [
  { id: 'all', label: 'All Essentials' },
  { id: 'printers', label: 'Printers' },
  { id: 'paper', label: 'Thermal Rolls' },
  { id: 'accessories', label: 'Accessories' },
];

const PRINTER_SLUGS: CategorySlug[] = [
  'portable-thermal-printers',
  'mini-bluetooth-printers',
  'label-printers',
];

export function HomePage() {
  const { addToBag, toggleWishlist, isInBag, isWishlisted } = useStorePreview();
  const [activeFilter, setActiveFilter] = useState<ShowcaseFilter>('all');
  const [categories, setCategories] = useState<CategoryItem[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [isCatalogLoading, setIsCatalogLoading] = useState<boolean>(true);
  const [catalogError, setCatalogError] = useState<string | null>(null);
  const [apiHealth, setApiHealth] = useState<HealthResponse | null>(null);

  const loadHomepageCatalog = useCallback(async () => {
    try {
      setIsCatalogLoading(true);
      setCatalogError(null);

      const [categoryList, productResult] = await Promise.all([
        fetchCategories(),
        fetchProducts({ limit: 24 }),
      ]);

      setCategories(categoryList);
      setProducts(productResult.items);
    } catch (err) {
      setCatalogError(
        err instanceof Error
          ? err.message
          : 'Unable to reach PocketPrint catalog API.'
      );
    } finally {
      setIsCatalogLoading(false);
    }
  }, []);

  useEffect(() => {
    loadHomepageCatalog();
  }, [loadHomepageCatalog]);

  useEffect(() => {
    let active = true;
    apiFetch<HealthResponse>('/health')
      .then((data) => {
        if (active) setApiHealth(data);
      })
      .catch(() => {
        if (active) setApiHealth(null);
      });
    return () => {
      active = false;
    };
  }, []);

  const filteredProducts = useMemo(() => {
    if (activeFilter === 'all') return products.slice(0, 9);
    if (activeFilter === 'printers') {
      return products.filter((p) => PRINTER_SLUGS.includes(p.category));
    }
    if (activeFilter === 'paper') {
      return products.filter((p) => p.category === 'thermal-paper-rolls');
    }
    return products.filter((p) => p.category === 'printer-accessories');
  }, [activeFilter, products]);

  return (
    <Layout>
      {/* 1. Editorial Hero Section */}
      <section className="relative overflow-hidden border-b border-border-subtle/70 bg-warm-white">
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-4 py-14 sm:px-6 sm:py-20 lg:grid-cols-12 lg:gap-10 lg:px-8 lg:py-24">
          <div className="lg:col-span-6 space-y-7 animate-fade-up">
            <div className="flex flex-wrap items-center gap-2.5">
              <Badge variant="sage">
                <Sparkles className="h-3 w-3" />
                PocketPrint Studio Hardware
              </Badge>
              {apiHealth?.status === 'ok' && (
                <Badge variant="outline">
                  <Server className="h-3 w-3 text-sage-dark" />
                  API &amp; MongoDB Connected
                </Badge>
              )}
            </div>

            <div className="space-y-4">
              <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-semibold tracking-tight text-charcoal leading-[1.06]">
                Print Small.
                <span className="block text-charcoal-muted">Create Big.</span>
              </h1>
              <p className="max-w-lg text-base sm:text-lg text-charcoal-muted leading-relaxed">
                Thoughtfully engineered portable thermal printers, mini Bluetooth companions, and
                clean adhesive labels designed to fit effortlessly in your pocket or studio desk.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3.5 pt-1">
              <Link to="/shop">
                <Button size="lg" rightIcon={<ArrowRight className="h-4 w-4" />}>
                  Shop Printers
                </Button>
              </Link>
              <a href="#featured-collection">
                <Button variant="secondary" size="lg">
                  Explore Demo Collection
                </Button>
              </a>
            </div>

            <div className="grid grid-cols-3 gap-4 border-t border-border-subtle pt-6 max-w-lg">
              <div>
                <p className="font-display text-sm font-semibold text-charcoal">Inkless Thermal</p>
                <p className="mt-0.5 text-xs text-charcoal-muted">No cartridges or toner</p>
              </div>
              <div>
                <p className="font-display text-sm font-semibold text-charcoal">Pocket Form</p>
                <p className="mt-0.5 text-xs text-charcoal-muted">Built for daily carry</p>
              </div>
              <div>
                <p className="font-display text-sm font-semibold text-charcoal">Wireless Flow</p>
                <p className="mt-0.5 text-xs text-charcoal-muted">Quick mobile pairing</p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6 animate-fade-up-delay-1">
            <div className="relative overflow-hidden rounded-[2rem] border border-border-subtle bg-soft-beige/70 shadow-(--shadow-soft)">
              <div className="aspect-[4/3.6] w-full overflow-hidden">
                <img
                  src="/images/hero-printer.jpg"
                  alt="PocketPrint portable thermal printer on architectural plinth"
                  className="h-full w-full object-cover"
                />
              </div>

              <div className="absolute bottom-4 left-4 right-4 sm:bottom-6 sm:left-6 sm:right-6 flex items-center justify-between gap-4 rounded-2xl border border-warm-white/60 bg-warm-white/90 px-4 py-3.5 backdrop-blur-md">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-sage-dark">
                    Featured Preview
                  </p>
                  <p className="font-display text-sm sm:text-base font-semibold text-charcoal">
                    PocketPrint One • Matte Charcoal &amp; Sage
                  </p>
                </div>
                <Link
                  to="/product/pocketprint-one-portable-thermal"
                  className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full bg-charcoal px-4 text-xs font-medium text-warm-white hover:bg-charcoal/90 transition-colors"
                >
                  <span>View</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Categories Bento Grid */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-22 lg:px-8">
        <SectionHeading
          eyebrow="Explore By Category"
          title="Five essentials for tactile printing."
          description="From pocket-sized Bluetooth printers to archival paper rolls and protective travel sleeves."
          actionLabel="View all categories"
          actionTo="/shop"
        />

        <div className="mt-10">
          {catalogError ? (
            <ErrorState message={catalogError} onRetry={loadHomepageCatalog} />
          ) : isCatalogLoading ? (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 3 }).map((_, idx) => (
                <SkeletonCard key={idx} />
              ))}
            </div>
          ) : categories.length === 0 ? (
            <EmptyState
              title="No categories seeded yet"
              description="Run the backend seeder (npm run seed) to populate PocketPrint demo categories."
              actionLabel="Retry"
              onAction={loadHomepageCatalog}
            />
          ) : (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {categories.map((category, index) => (
                <CategoryCard key={category.id} category={category} featured={index === 0} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 3. Featured Collection */}
      <section
        id="featured-collection"
        className="border-y border-border-subtle/70 bg-soft-beige/35 py-16 sm:py-22"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="Curated Hardware &amp; Media"
            title="Featured Showcase"
            description="Served live from MongoDB via Express REST APIs. Sample product titles and INR prices remain demo placeholders."
            rightSlot={
              <div
                role="tablist"
                aria-label="Filter showcase products"
                className="inline-flex flex-wrap gap-1.5 rounded-full border border-border-subtle bg-warm-white p-1.5"
              >
                {FILTER_TABS.map((tab) => {
                  const isSelected = activeFilter === tab.id;
                  return (
                    <button
                      key={tab.id}
                      role="tab"
                      type="button"
                      aria-selected={isSelected}
                      onClick={() => setActiveFilter(tab.id)}
                      className={`rounded-full px-4 py-1.5 text-xs font-medium transition-all ${
                        isSelected
                          ? 'bg-charcoal text-warm-white shadow-xs'
                          : 'text-charcoal-muted hover:text-charcoal'
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>
            }
          />

          <div className="mt-6 flex items-center gap-2.5 rounded-2xl border border-border-subtle bg-warm-white/90 px-4 py-3 text-xs text-charcoal-muted">
            <Info className="h-4 w-4 shrink-0 text-sage-dark" />
            <span>
              <strong className="font-medium text-charcoal">Live MongoDB Demo Catalog:</strong>{' '}
              Items below are loaded from <code className="font-mono">/api/products</code>.
              Cart &amp; wishlist persistence via authenticated user accounts arrives in Phases 5–6.
            </span>
          </div>

          <div className="mt-8">
            {catalogError ? (
              <ErrorState message={catalogError} onRetry={loadHomepageCatalog} />
            ) : isCatalogLoading ? (
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {Array.from({ length: 3 }).map((_, idx) => (
                  <SkeletonCard key={idx} />
                ))}
              </div>
            ) : filteredProducts.length === 0 ? (
              <EmptyState
                title="No sample items in this view"
                description="Try switching back to All Essentials to browse the rest of the demo PocketPrint lineup."
                actionLabel="Reset filter"
                onAction={() => setActiveFilter('all')}
              />
            ) : (
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {filteredProducts.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    isWishlisted={isWishlisted(product.id)}
                    isAddedToBag={isInBag(product.id)}
                    onToggleWishlist={toggleWishlist}
                    onAddToBag={(item) => addToBag(item, 1, item.swatches?.[0]?.name)}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 4. Craftsmanship & Design Philosophy Band */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-22 lg:px-8">
        <SectionHeading
          eyebrow="Designed For Clarity"
          title="Why creators choose thermal."
          align="center"
          description="Minimalist hardware that removes ink refills, bulky cables, and desktop clutter from everyday printing."
        />

        <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
          <div className="rounded-3xl border border-border-subtle bg-warm-white p-7 sm:p-8">
            <div className="mb-5 flex h-11 w-11 items-center justify-center rounded-2xl bg-sage-green/45 text-charcoal">
              <Feather className="h-5 w-5" />
            </div>
            <h3 className="font-display text-lg font-semibold text-charcoal">
              Quietly Minimal Industrial Form
            </h3>
            <p className="mt-2.5 text-sm text-charcoal-muted leading-relaxed">
              Soft matte surfaces in warm white, charcoal, and sage green made to live comfortably
              on modern desks and in daily carry bags.
            </p>
          </div>

          <div className="rounded-3xl border border-border-subtle bg-warm-white p-7 sm:p-8">
            <div className="mb-5 flex h-11 w-11 items-center justify-center rounded-2xl bg-soft-beige text-charcoal">
              <Bluetooth className="h-5 w-5" />
            </div>
            <h3 className="font-display text-lg font-semibold text-charcoal">
              Effortless Mobile Workflow
            </h3>
            <p className="mt-2.5 text-sm text-charcoal-muted leading-relaxed">
              Pair wirelessly in seconds to print checklists, study diagrams, journal photos, and
              custom adhesive labels without ink cartridges.
            </p>
          </div>

          <div className="rounded-3xl border border-border-subtle bg-warm-white p-7 sm:p-8">
            <div className="mb-5 flex h-11 w-11 items-center justify-center rounded-2xl bg-sage-green/45 text-charcoal">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <h3 className="font-display text-lg font-semibold text-charcoal">
              Built End-to-End for D2C Trust
            </h3>
            <p className="mt-2.5 text-sm text-charcoal-muted leading-relaxed">
              Backed by transparent order tracking, verified server-side cart validation, and secure
              checkout architecture in upcoming phases.
            </p>
          </div>
        </div>
      </section>

      {/* 5. Everyday Use-Case Stories */}
      <section className="bg-charcoal text-warm-white py-16 sm:py-22">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div className="max-w-xl space-y-2.5">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-sage-green">
                In Practice
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight leading-[1.12]">
                Small prints, big daily momentum.
              </h2>
            </div>
            <Link
              to="/about"
              className="inline-flex items-center gap-2 text-sm font-medium text-sage-green hover:text-warm-white transition-colors"
            >
              <span>Read our story</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
            {DEMO_WORKFLOW_STORIES.map((story) => (
              <article
                key={story.id}
                className="group overflow-hidden rounded-3xl border border-warm-white/12 bg-warm-white/[0.04] transition-colors hover:bg-warm-white/[0.07]"
              >
                <div className="aspect-[16/11] w-full overflow-hidden bg-soft-beige/10">
                  <img
                    src={story.image}
                    alt={story.title}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="p-6">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-sage-green">
                    {story.category}
                  </p>
                  <h3 className="mt-2 font-display text-lg font-semibold text-warm-white">
                    {story.title}
                  </h3>
                  <p className="mt-2 text-sm text-warm-white/70 leading-relaxed">
                    {story.summary}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 6. Community / Sample Testimonials */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-22 lg:px-8">
        <SectionHeading
          eyebrow="Community Notes (Sample Data)"
          title="Built for makers, students, and studios."
          align="center"
        />

        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
          {DEMO_TESTIMONIALS.map((item) => (
            <blockquote
              key={item.id}
              className="flex flex-col justify-between rounded-3xl border border-border-subtle bg-soft-beige/45 p-6 sm:p-7"
            >
              <div>
                <Quote className="h-5 w-5 text-sage-dark mb-4" />
                <p className="text-sm sm:text-base text-charcoal leading-relaxed">
                  &ldquo;{item.quote}&rdquo;
                </p>
              </div>
              <footer className="mt-6 border-t border-border-subtle pt-4 flex items-center justify-between gap-2">
                <div>
                  <p className="text-sm font-semibold text-charcoal">{item.author}</p>
                  <p className="text-xs text-charcoal-muted">{item.role}</p>
                </div>
                <Badge variant="outline">{item.productName}</Badge>
              </footer>
            </blockquote>
          ))}
        </div>
      </section>

      {/* 7. Bottom CTA Banner */}
      <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-8 rounded-[2rem] border border-border-subtle bg-soft-beige px-7 py-12 sm:px-12 sm:py-14 lg:flex-row lg:items-center">
          <div className="max-w-xl space-y-3">
            <Badge variant="sage">
              <Layers className="h-3 w-3" />
              PocketPrint D2C Storefront
            </Badge>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-charcoal">
              Ready to build your portable printing setup?
            </h2>
            <p className="text-sm sm:text-base text-charcoal-muted leading-relaxed">
              Browse sample hardware, paper rolls, and accessories — authentication, persistent
              cart, and Razorpay checkout will connect in Phases 5–7.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link to="/shop">
              <Button size="lg" rightIcon={<CheckCircle2 className="h-4 w-4" />}>
                Browse Shop
              </Button>
            </Link>
            <Link to="/contact">
              <Button variant="outline" size="lg">
                Contact Studio
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </Layout>
  );
}
