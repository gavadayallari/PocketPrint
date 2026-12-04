import { useCallback, useEffect, useState } from 'react';
import { Info, RotateCcw, Search, SlidersHorizontal, X } from 'lucide-react';
import { useStorePreview } from '../../context/StorePreviewContext';
import { fetchCategories, fetchProducts } from '../../services/catalogApi';
import type { CategoryItem, CategorySlug, Product, SortOption } from '../../types';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { EmptyState } from '../ui/EmptyState';
import { ErrorState } from '../ui/ErrorState';
import { SkeletonCard } from '../ui/SkeletonCard';
import { formatInr, ProductCard } from './ProductCard';

interface ProductCatalogViewProps {
  eyebrow: string;
  title: string;
  description: string;
  lockedCategory?: CategorySlug;
  initialSearchQuery?: string;
  onSearchQueryChange?: (value: string) => void;
}

const MAX_PRICE_CEILING = 5000;

const PRICE_PRESETS = [
  { label: 'All Prices', value: MAX_PRICE_CEILING },
  { label: 'Under ₹1,000', value: 1000 },
  { label: 'Under ₹3,500', value: 3500 },
];

export function ProductCatalogView({
  eyebrow,
  title,
  description,
  lockedCategory,
  initialSearchQuery = '',
  onSearchQueryChange,
}: ProductCatalogViewProps) {
  const { addToBag, toggleWishlist, isInBag, isWishlisted } = useStorePreview();

  const [categories, setCategories] = useState<CategoryItem[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [totalCount, setTotalCount] = useState<number>(0);

  const [searchQuery, setSearchQuery] = useState(initialSearchQuery);
  const [debouncedSearch, setDebouncedSearch] = useState(initialSearchQuery);
  const [selectedCategories, setSelectedCategories] = useState<CategorySlug[]>(
    lockedCategory ? [lockedCategory] : []
  );
  const [maxPrice, setMaxPrice] = useState<number>(MAX_PRICE_CEILING);
  const [inStockOnly, setInStockOnly] = useState<boolean>(false);
  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState<boolean>(false);

  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setSearchQuery(initialSearchQuery);
    setDebouncedSearch(initialSearchQuery);
  }, [initialSearchQuery]);

  useEffect(() => {
    setSelectedCategories(lockedCategory ? [lockedCategory] : []);
  }, [lockedCategory]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(searchQuery);
    }, 220);
    return () => window.clearTimeout(timer);
  }, [searchQuery]);

  useEffect(() => {
    if (lockedCategory) return;
    let active = true;
    fetchCategories()
      .then((list) => {
        if (active) setCategories(list);
      })
      .catch(() => {
        // Categories error handled cleanly alongside product load
      });
    return () => {
      active = false;
    };
  }, [lockedCategory]);

  const loadProducts = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);

      const response = await fetchProducts({
        q: debouncedSearch,
        categories: selectedCategories,
        maxPrice: maxPrice < MAX_PRICE_CEILING ? maxPrice : undefined,
        inStock: inStockOnly ? true : undefined,
        sort: sortBy,
        limit: 24,
      });

      setProducts(response.items);
      setTotalCount(response.pagination.total);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to fetch catalog from backend API. Ensure MongoDB & Express server are running.'
      );
    } finally {
      setIsLoading(false);
    }
  }, [debouncedSearch, selectedCategories, maxPrice, inStockOnly, sortBy]);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  function handleSearchChange(nextValue: string) {
    setSearchQuery(nextValue);
    onSearchQueryChange?.(nextValue);
  }

  function toggleCategory(slug: CategorySlug) {
    if (lockedCategory) return;
    setSelectedCategories((prev) =>
      prev.includes(slug) ? prev.filter((item) => item !== slug) : [...prev, slug]
    );
  }

  function resetAllFilters() {
    handleSearchChange('');
    setSelectedCategories(lockedCategory ? [lockedCategory] : []);
    setMaxPrice(MAX_PRICE_CEILING);
    setInStockOnly(false);
    setSortBy('featured');
  }

  const hasActiveFilters =
    Boolean(searchQuery.trim()) ||
    (!lockedCategory && selectedCategories.length > 0) ||
    maxPrice < MAX_PRICE_CEILING ||
    inStockOnly ||
    sortBy !== 'featured';

  const filterPanelContent = (
    <div className="space-y-7">
      {!lockedCategory && (
        <div>
          <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-charcoal">
            Category
          </h3>
          <div className="mt-3.5 space-y-2.5">
            {categories.map((cat) => {
              const checked = selectedCategories.includes(cat.slug);
              return (
                <label
                  key={cat.id}
                  className="flex cursor-pointer items-center justify-between gap-2 text-sm text-charcoal-muted hover:text-charcoal"
                >
                  <span className="flex items-center gap-2.5">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleCategory(cat.slug)}
                      className="h-4 w-4 rounded border-border-subtle accent-charcoal"
                    />
                    <span className={checked ? 'font-medium text-charcoal' : ''}>{cat.name}</span>
                  </span>
                </label>
              );
            })}
            {categories.length === 0 && !isLoading && (
              <p className="text-xs text-charcoal-muted">No categories loaded.</p>
            )}
          </div>
        </div>
      )}

      <div className={lockedCategory ? '' : 'border-t border-border-subtle pt-6'}>
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-charcoal">
            Max Price (Demo)
          </h3>
          <span className="text-xs font-semibold text-charcoal">{formatInr(maxPrice)}</span>
        </div>

        <input
          type="range"
          min={500}
          max={MAX_PRICE_CEILING}
          step={100}
          value={maxPrice}
          onChange={(e) => setMaxPrice(Number(e.target.value))}
          aria-label="Maximum sample price"
          className="mt-3 w-full accent-charcoal"
        />

        <div className="mt-3 flex flex-wrap gap-1.5">
          {PRICE_PRESETS.map((preset) => (
            <button
              key={preset.value}
              type="button"
              onClick={() => setMaxPrice(preset.value)}
              className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                maxPrice === preset.value
                  ? 'bg-charcoal text-warm-white'
                  : 'bg-soft-beige/80 text-charcoal-muted hover:text-charcoal'
              }`}
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      <div className="border-t border-border-subtle pt-6">
        <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-charcoal">
          Availability
        </h3>
        <label className="mt-3.5 flex cursor-pointer items-center gap-2.5 text-sm text-charcoal-muted hover:text-charcoal">
          <input
            type="checkbox"
            checked={inStockOnly}
            onChange={(e) => setInStockOnly(e.target.checked)}
            className="h-4 w-4 rounded border-border-subtle accent-charcoal"
          />
          <span className={inStockOnly ? 'font-medium text-charcoal' : ''}>
            In stock only (demo status)
          </span>
        </label>
      </div>

      {hasActiveFilters && (
        <div className="border-t border-border-subtle pt-5">
          <Button
            variant="outline"
            size="sm"
            onClick={resetAllFilters}
            leftIcon={<RotateCcw className="h-3.5 w-3.5" />}
            className="w-full"
          >
            Reset all filters
          </Button>
        </div>
      )}
    </div>
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
      <div className="border-b border-border-subtle pb-8">
        <Badge variant="sage" className="mb-3">
          {eyebrow}
        </Badge>
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl space-y-2.5">
            <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight text-charcoal">
              {title}
            </h1>
            <p className="text-sm sm:text-base text-charcoal-muted leading-relaxed">
              {description}
            </p>
          </div>

          <p className="text-xs sm:text-sm font-medium text-charcoal-muted shrink-0">
            Showing <span className="text-charcoal font-semibold">{products.length}</span> of{' '}
            {totalCount} items
          </p>
        </div>

        <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1 max-w-md">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-charcoal-muted" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => handleSearchChange(e.target.value)}
              placeholder="Search by name, category, or keyword..."
              aria-label="Filter catalog products"
              className="h-11 w-full rounded-full border border-border-subtle bg-warm-white pl-10 pr-4 text-sm text-charcoal placeholder:text-charcoal-muted/70 focus:border-charcoal focus:outline-none"
            />
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setMobileFiltersOpen(true)}
              className="inline-flex lg:hidden h-11 items-center gap-2 rounded-full border border-border-subtle bg-warm-white px-4 text-xs font-medium text-charcoal hover:bg-soft-beige transition-colors"
            >
              <SlidersHorizontal className="h-4 w-4" />
              <span>Filters</span>
            </button>

            <label className="flex items-center gap-2 rounded-full border border-border-subtle bg-warm-white px-4 h-11 text-xs font-medium text-charcoal-muted">
              <span className="hidden sm:inline">Sort:</span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                aria-label="Sort products"
                className="bg-transparent text-xs font-semibold text-charcoal focus:outline-none"
              >
                <option value="featured">Featured</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="rating-desc">Highest Rated</option>
              </select>
            </label>
          </div>
        </div>

        <div className="mt-5 flex items-center gap-2.5 rounded-2xl border border-border-subtle bg-soft-beige/45 px-4 py-2.5 text-xs text-charcoal-muted">
          <Info className="h-4 w-4 shrink-0 text-sage-dark" />
          <span>
            <strong className="font-medium text-charcoal">Live MongoDB Demo Catalog:</strong>{' '}
            Catalog items are served from Express &amp; MongoDB (<code className="font-mono">/api/products</code>).
            Sample names and prices remain placeholder demo records until Phase 8 Admin updates.
          </span>
        </div>
      </div>

      <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-12">
        <aside
          aria-label="Product filters"
          className="hidden lg:block lg:col-span-3 rounded-3xl border border-border-subtle bg-warm-white p-6 h-fit sticky top-24"
        >
          {filterPanelContent}
        </aside>

        <div className="lg:col-span-9">
          {error ? (
            <ErrorState
              title="Unable to fetch catalog"
              message={error}
              onRetry={loadProducts}
            />
          ) : isLoading ? (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {Array.from({ length: 6 }).map((_, idx) => (
                <SkeletonCard key={idx} />
              ))}
            </div>
          ) : products.length === 0 ? (
            <EmptyState
              title="No matching PocketPrint items"
              description="Try clearing a filter, raising the sample price limit, or searching with another term."
              actionLabel="Reset filters"
              onAction={resetAllFilters}
            />
          ) : (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {products.map((product) => (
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

      {mobileFiltersOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Filter products"
          className="fixed inset-0 z-50 flex lg:hidden bg-charcoal/40 backdrop-blur-xs"
        >
          <div className="ml-auto flex h-full w-full max-w-xs flex-col overflow-y-auto bg-warm-white p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-border-subtle pb-4 mb-6">
              <h2 className="font-display text-lg font-semibold text-charcoal">Filters</h2>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                aria-label="Close filters"
                className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-soft-beige"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="flex-1">{filterPanelContent}</div>
            <div className="mt-6 pt-4 border-t border-border-subtle">
              <Button className="w-full" onClick={() => setMobileFiltersOpen(false)}>
                View {products.length} results
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
