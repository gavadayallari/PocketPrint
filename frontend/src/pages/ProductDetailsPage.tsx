import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  Check,
  ChevronRight,
  Heart,
  Info,
  Minus,
  Plus,
  ShoppingBag,
  Star,
} from 'lucide-react';
import { Layout } from '../components/layout/Layout';
import { formatInr, ProductCard } from '../components/product/ProductCard';
import { ProductGallery } from '../components/product/ProductGallery';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { EmptyState } from '../components/ui/EmptyState';
import { ErrorState } from '../components/ui/ErrorState';
import { useAuth } from '../context/AuthContext';
import { useStorePreview } from '../context/StorePreviewContext';
import { fetchProductBySlug, submitProductReviewApi } from '../services/catalogApi';
import type { Product, ReviewItem } from '../types';

type DetailTab = 'overview' | 'specs' | 'box' | 'reviews';

export function ProductDetailsPage() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const { addToBag, toggleWishlist, isWishlisted } = useStorePreview();

  const [product, setProduct] = useState<Product | null>(null);
  const [reviews, setReviews] = useState<ReviewItem[]>([]);
  const [relatedProducts, setRelatedProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [notFound, setNotFound] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const [selectedSwatch, setSelectedSwatch] = useState<string>('');
  const [quantity, setQuantity] = useState<number>(1);
  const [activeTab, setActiveTab] = useState<DetailTab>('overview');
  const [justAdded, setJustAdded] = useState<boolean>(false);

  const [reviewRating, setReviewRating] = useState<number>(5);
  const [reviewTitle, setReviewTitle] = useState<string>('');
  const [reviewComment, setReviewComment] = useState<string>('');
  const [reviewSubmitting, setReviewSubmitting] = useState<boolean>(false);
  const [reviewError, setReviewError] = useState<string | null>(null);
  const [reviewSuccess, setReviewSuccess] = useState<string | null>(null);

  const loadProduct = useCallback(async () => {
    if (!slug) {
      setNotFound(true);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);
      setNotFound(false);

      const data = await fetchProductBySlug(slug);
      setProduct(data.product);
      setReviews(data.reviews);
      setRelatedProducts(data.relatedProducts);
      setSelectedSwatch(data.product.swatches?.[0]?.name ?? '');
      setQuantity(1);
      setActiveTab('overview');
      setJustAdded(false);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to load product';
      if (msg.toLowerCase().includes('not found')) {
        setNotFound(true);
      } else {
        setError(msg);
      }
    } finally {
      setLoading(false);
    }
  }, [slug]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    loadProduct();
  }, [loadProduct]);

  if (loading) {
    return (
      <Layout>
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 animate-pulse">
          <div className="mb-8 h-4 w-64 rounded-full bg-soft-beige" />
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-14">
            <div className="lg:col-span-6 aspect-[4/4.1] rounded-[2rem] bg-soft-beige" />
            <div className="lg:col-span-6 space-y-5">
              <div className="h-6 w-36 rounded-full bg-soft-beige" />
              <div className="h-10 w-3/4 rounded-2xl bg-soft-beige" />
              <div className="h-20 w-full rounded-2xl bg-soft-beige" />
              <div className="h-12 w-full rounded-full bg-soft-beige" />
            </div>
          </div>
        </div>
      </Layout>
    );
  }

  if (error) {
    return (
      <Layout>
        <section className="mx-auto max-w-3xl px-4 py-20 sm:px-6 lg:px-8">
          <ErrorState message={error} onRetry={loadProduct} />
        </section>
      </Layout>
    );
  }

  if (notFound || !product) {
    return (
      <Layout>
        <section className="mx-auto max-w-3xl px-4 py-20 sm:px-6 lg:px-8">
          <EmptyState
            title="Product not found"
            description="We could not locate that item in the PocketPrint catalog."
            actionLabel="Browse Shop All"
            onAction={() => navigate('/shop')}
          />
        </section>
      </Layout>
    );
  }

  const wishlisted = isWishlisted(product.id);

  function handleAddToBag() {
    if (!product || !product.inStock) return;
    addToBag(product, quantity, selectedSwatch || undefined);
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1800);
  }

  return (
    <Layout>
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
        <nav aria-label="Breadcrumb" className="mb-8 flex flex-wrap items-center gap-2 text-xs text-charcoal-muted">
          <Link to="/" className="hover:text-charcoal transition-colors">
            Home
          </Link>
          <ChevronRight className="h-3.5 w-3.5" />
          <Link
            to={`/category/${product.category}`}
            className="hover:text-charcoal transition-colors"
          >
            {product.categoryLabel}
          </Link>
          <ChevronRight className="h-3.5 w-3.5" />
          <span className="font-medium text-charcoal">{product.name}</span>
        </nav>

        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-14">
          <div className="lg:col-span-6">
            <ProductGallery
              images={product.gallery}
              productName={product.name}
              badge={product.badge}
            />
          </div>

          <div className="lg:col-span-6 space-y-6">
            <div className="space-y-3 border-b border-border-subtle pb-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <Badge variant="sage">{product.categoryLabel}</Badge>
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-charcoal">
                  <Star className="h-3.5 w-3.5 fill-charcoal text-charcoal" />
                  <span>{product.rating.toFixed(1)}</span>
                  <span className="text-charcoal-muted">({reviews.length} reviews)</span>
                </span>
              </div>

              <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-charcoal">
                {product.name}
              </h1>

              <p className="text-sm sm:text-base text-charcoal-muted leading-relaxed">
                {product.description}
              </p>

              <div className="pt-2 flex flex-wrap items-baseline gap-3">
                <span className="font-display text-2xl sm:text-3xl font-semibold text-charcoal">
                  {formatInr(product.price)}
                </span>
                {product.compareAtPrice && (
                  <span className="text-base text-charcoal-muted line-through">
                    {formatInr(product.compareAtPrice)}
                  </span>
                )}
                {product.isDemo && <Badge variant="outline">Demo Price</Badge>}
              </div>
            </div>

            {product.swatches && product.swatches.length > 0 && (
              <div className="space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold uppercase tracking-[0.16em] text-charcoal">
                    Finish
                  </span>
                  <span className="font-medium text-charcoal-muted">{selectedSwatch}</span>
                </div>
                <div className="flex flex-wrap gap-2.5">
                  {product.swatches.map((swatch) => {
                    const active = selectedSwatch === swatch.name;
                    return (
                      <button
                        key={swatch.name}
                        type="button"
                        onClick={() => setSelectedSwatch(swatch.name)}
                        aria-pressed={active}
                        className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-2 text-xs font-medium transition-all ${
                          active
                            ? 'border-charcoal bg-soft-beige text-charcoal'
                            : 'border-border-subtle bg-warm-white text-charcoal-muted hover:border-charcoal/40'
                        }`}
                      >
                        <span
                          className="h-3.5 w-3.5 rounded-full border border-charcoal/20"
                          style={{ backgroundColor: swatch.hex }}
                        />
                        <span>{swatch.name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="space-y-4 pt-1">
              <div className="flex flex-wrap items-center gap-3">
                <div className="inline-flex h-12 items-center rounded-full border border-border-subtle bg-warm-white px-2">
                  <button
                    type="button"
                    aria-label="Decrease quantity"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="flex h-8 w-8 items-center justify-center rounded-full text-charcoal hover:bg-soft-beige transition-colors"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <span className="w-10 text-center text-sm font-semibold text-charcoal">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    aria-label="Increase quantity"
                    onClick={() => setQuantity((q) => Math.min(10, q + 1))}
                    className="flex h-8 w-8 items-center justify-center rounded-full text-charcoal hover:bg-soft-beige transition-colors"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>

                <Button
                  size="lg"
                  disabled={!product.inStock}
                  onClick={handleAddToBag}
                  variant={justAdded ? 'sage' : 'primary'}
                  leftIcon={
                    justAdded ? (
                      <Check className="h-4 w-4" />
                    ) : (
                      <ShoppingBag className="h-4 w-4" />
                    )
                  }
                  className="flex-1 min-w-[200px]"
                >
                  {!product.inStock
                    ? 'Currently Out of Stock (Demo)'
                    : justAdded
                      ? 'Added to Bag Preview'
                      : 'Add to Bag'}
                </Button>

                <button
                  type="button"
                  onClick={() => toggleWishlist(product.id)}
                  aria-label={wishlisted ? 'Remove from wishlist' : 'Save to wishlist'}
                  aria-pressed={wishlisted}
                  className={`flex h-12 w-12 items-center justify-center rounded-full border transition-colors ${
                    wishlisted
                      ? 'border-charcoal bg-charcoal text-warm-white'
                      : 'border-border-subtle bg-warm-white text-charcoal hover:bg-soft-beige'
                  }`}
                >
                  <Heart className={`h-4 w-4 ${wishlisted ? 'fill-current' : ''}`} />
                </button>
              </div>

              <div className="flex items-start gap-2.5 rounded-2xl border border-border-subtle bg-soft-beige/45 px-4 py-3 text-xs text-charcoal-muted">
                <Info className="h-4 w-4 shrink-0 text-sage-dark mt-0.5" />
                <span>
                  <strong className="font-medium text-charcoal">MongoDB Demo Record:</strong>{' '}
                  Loaded from <code className="font-mono">/api/products/{product.slug}</code>.
                  Server-validated cart &amp; Razorpay checkout connect in Phases 6–7.
                </span>
              </div>
            </div>

            <div className="pt-2">
              <div
                role="tablist"
                aria-label="Product details"
                className="flex flex-wrap gap-2 border-b border-border-subtle pb-3"
              >
                {(
                  [
                    { id: 'overview', label: 'Highlights' },
                    { id: 'specs', label: 'Demo Specs' },
                    { id: 'box', label: 'In the Box' },
                    { id: 'reviews', label: `Reviews (${reviews.length})` },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    role="tab"
                    type="button"
                    aria-selected={activeTab === tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`rounded-full px-4 py-1.5 text-xs font-medium transition-colors ${
                      activeTab === tab.id
                        ? 'bg-charcoal text-warm-white'
                        : 'text-charcoal-muted hover:bg-soft-beige hover:text-charcoal'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <div className="pt-5">
                {activeTab === 'overview' && (
                  <ul className="space-y-3">
                    {product.highlights.map((point) => (
                      <li
                        key={point}
                        className="flex items-start gap-2.5 text-sm text-charcoal-muted"
                      >
                        <Check className="h-4 w-4 shrink-0 text-sage-dark mt-0.5" />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                )}

                {activeTab === 'specs' && (
                  <dl className="divide-y divide-border-subtle rounded-2xl border border-border-subtle bg-warm-white">
                    {product.sampleSpecs.map((row) => (
                      <div
                        key={row.label}
                        className="flex flex-col gap-1 px-4 py-3 text-sm sm:flex-row sm:justify-between"
                      >
                        <dt className="font-medium text-charcoal-muted">{row.label}</dt>
                        <dd className="font-medium text-charcoal">{row.value}</dd>
                      </div>
                    ))}
                  </dl>
                )}

                {activeTab === 'box' && (
                  <ul className="space-y-2.5 rounded-2xl border border-border-subtle bg-soft-beige/40 p-5 text-sm text-charcoal">
                    {product.inTheBox.map((item) => (
                      <li key={item} className="flex items-center gap-2.5">
                        <span className="h-1.5 w-1.5 rounded-full bg-sage-dark" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                )}

                {activeTab === 'reviews' && (
                  <div className="space-y-4">
                    {reviews.length === 0 ? (
                      <p className="rounded-2xl border border-dashed border-border-subtle p-6 text-center text-sm text-charcoal-muted">
                        No reviews yet for this product.
                      </p>
                    ) : (
                      reviews.map((review) => (
                        <div
                          key={review.id}
                          className="rounded-2xl border border-border-subtle bg-warm-white p-4"
                        >
                          <div className="flex items-center justify-between gap-2 mb-1.5">
                            <span className="text-xs font-semibold text-charcoal">
                              {review.title || 'Review'}
                            </span>
                            <span className="inline-flex items-center gap-1 text-xs font-medium text-charcoal">
                              <Star className="h-3 w-3 fill-charcoal text-charcoal" />
                              {review.rating.toFixed(1)}
                            </span>
                          </div>
                          <p className="text-sm text-charcoal">&ldquo;{review.comment}&rdquo;</p>
                          <p className="mt-2 text-xs text-charcoal-muted">
                            {review.authorName} • {review.authorRole}
                          </p>
                        </div>
                      ))
                    )}

                    {isAuthenticated ? (
                      <form
                        onSubmit={async (e: FormEvent) => {
                          e.preventDefault();
                          setReviewError(null);
                          setReviewSuccess(null);
                          try {
                            setReviewSubmitting(true);
                            const created = await submitProductReviewApi(product.id, {
                              rating: reviewRating,
                              title: reviewTitle.trim(),
                              comment: reviewComment.trim(),
                            });
                            setReviews((prev) => [created, ...prev]);
                            setReviewTitle('');
                            setReviewComment('');
                            setReviewSuccess('Thank you! Your review has been posted.');
                          } catch (err) {
                            setReviewError(
                              err instanceof Error ? err.message : 'Unable to submit review.'
                            );
                          } finally {
                            setReviewSubmitting(false);
                          }
                        }}
                        className="rounded-2xl border border-border-subtle bg-soft-beige/35 p-4 space-y-3"
                      >
                        <p className="text-xs font-semibold uppercase tracking-wider text-charcoal">
                          Write a Review
                        </p>
                        {reviewError && <p className="text-xs text-red-700">{reviewError}</p>}
                        {reviewSuccess && <p className="text-xs text-sage-dark">{reviewSuccess}</p>}
                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                          <select
                            value={reviewRating}
                            onChange={(e) => setReviewRating(Number(e.target.value))}
                            aria-label="Rating"
                            className="h-10 rounded-xl border border-border-subtle bg-warm-white px-3 text-xs font-medium"
                          >
                            {[5, 4, 3, 2, 1].map((n) => (
                              <option key={n} value={n}>
                                {n} Star{n > 1 ? 's' : ''}
                              </option>
                            ))}
                          </select>
                          <input
                            type="text"
                            value={reviewTitle}
                            onChange={(e) => setReviewTitle(e.target.value)}
                            placeholder="Short title (optional)"
                            className="sm:col-span-2 h-10 rounded-xl border border-border-subtle bg-warm-white px-3 text-xs"
                          />
                        </div>
                        <textarea
                          rows={2}
                          required
                          minLength={5}
                          value={reviewComment}
                          onChange={(e) => setReviewComment(e.target.value)}
                          placeholder="Share your experience..."
                          className="w-full rounded-xl border border-border-subtle bg-warm-white p-3 text-xs"
                        />
                        <Button type="submit" size="sm" isLoading={reviewSubmitting}>
                          Submit Review
                        </Button>
                      </form>
                    ) : (
                      <p className="text-xs text-charcoal-muted">
                        <Link to="/login" className="font-semibold text-charcoal underline">
                          Sign in
                        </Link>{' '}
                        to submit a verified review.
                      </p>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {relatedProducts.length > 0 && (
          <section className="mt-20 border-t border-border-subtle pt-14">
            <div className="mb-8 flex items-end justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-sage-dark">
                  Pair It With
                </p>
                <h2 className="mt-1 font-display text-2xl sm:text-3xl font-semibold text-charcoal">
                  Related Essentials
                </h2>
              </div>
              <Link
                to="/shop"
                className="text-sm font-medium text-charcoal hover:text-charcoal-muted transition-colors"
              >
                View all
              </Link>
            </div>

            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {relatedProducts.map((related) => (
                <ProductCard
                  key={related.id}
                  product={related}
                  isWishlisted={isWishlisted(related.id)}
                  onToggleWishlist={toggleWishlist}
                  onAddToBag={(item) => addToBag(item, 1, item.swatches?.[0]?.name)}
                />
              ))}
            </div>
          </section>
        )}
      </div>
    </Layout>
  );
}
