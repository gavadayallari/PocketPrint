import { Heart, Plus, Check, Star } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { Product } from '../../types';
import { Badge } from '../ui/Badge';

interface ProductCardProps {
  product: Product;
  isWishlisted?: boolean;
  isAddedToBag?: boolean;
  onToggleWishlist?: (productId: string) => void;
  onAddToBag?: (product: Product) => void;
}

export function formatInr(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function ProductCard({
  product,
  isWishlisted = false,
  isAddedToBag = false,
  onToggleWishlist,
  onAddToBag,
}: ProductCardProps) {
  return (
    <article className="group flex flex-col overflow-hidden rounded-3xl border border-border-subtle/80 bg-warm-white transition-all duration-300 hover:-translate-y-1 hover:shadow-(--shadow-soft)">
      {/* Studio Image Container */}
      <div className="relative aspect-[4/4.1] w-full overflow-hidden bg-soft-beige/70">
        <Link to={`/product/${product.slug}`} className="block h-full w-full">
          <img
            src={product.image}
            alt={product.name}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
          />
        </Link>

        {/* Top Badges */}
        <div className="pointer-events-none absolute inset-x-4 top-4 flex items-start justify-between gap-2">
          {product.badge ? (
            <Badge variant="charcoal" className="shadow-xs">
              {product.badge}
            </Badge>
          ) : (
            <span />
          )}

          {onToggleWishlist && (
            <button
              type="button"
              onClick={() => onToggleWishlist(product.id)}
              aria-label={isWishlisted ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
              className={`pointer-events-auto flex h-9 w-9 items-center justify-center rounded-full border backdrop-blur-sm transition-all duration-200 ${
                isWishlisted
                  ? 'border-charcoal bg-charcoal text-warm-white'
                  : 'border-border-subtle bg-warm-white/85 text-charcoal hover:bg-warm-white'
              }`}
            >
              <Heart className={`h-4 w-4 ${isWishlisted ? 'fill-current' : ''}`} />
            </button>
          )}
        </div>
      </div>

      {/* Product Details */}
      <div className="flex flex-1 flex-col justify-between p-5 sm:p-6">
        <div>
          <div className="flex items-center justify-between gap-2 text-xs text-charcoal-muted">
            <span className="truncate font-medium">{product.categoryLabel}</span>
            <span className="inline-flex items-center gap-1 shrink-0 text-charcoal">
              <Star className="h-3.5 w-3.5 fill-charcoal text-charcoal" />
              <span className="font-medium">{product.rating.toFixed(1)}</span>
              <span className="text-charcoal-muted">({product.reviewCount})</span>
            </span>
          </div>

          <Link
            to={`/product/${product.slug}`}
            className="mt-2 block font-display text-lg font-semibold tracking-tight text-charcoal hover:text-charcoal-muted transition-colors"
          >
            {product.name}
          </Link>

          <p className="mt-1 text-xs sm:text-sm text-charcoal-muted line-clamp-1">
            {product.subtitle}
          </p>

          {/* Swatches */}
          {product.swatches && product.swatches.length > 0 && (
            <div className="mt-3.5 flex items-center gap-2" aria-label="Available finishes">
              {product.swatches.map((swatch) => (
                <span
                  key={swatch.name}
                  title={swatch.name}
                  className="h-3.5 w-3.5 rounded-full border border-charcoal/20"
                  style={{ backgroundColor: swatch.hex }}
                />
              ))}
            </div>
          )}
        </div>

        {/* Price & Action */}
        <div className="mt-5 flex items-center justify-between gap-3 border-t border-border-subtle/70 pt-4">
          <div className="flex flex-col">
            <div className="flex items-baseline gap-2">
              <span className="font-display text-base sm:text-lg font-semibold text-charcoal">
                {formatInr(product.price)}
              </span>
              {product.compareAtPrice && (
                <span className="text-xs text-charcoal-muted line-through">
                  {formatInr(product.compareAtPrice)}
                </span>
              )}
            </div>
            {product.isDemo && (
              <span className="text-[10px] uppercase tracking-wider text-charcoal-muted">
                Demo Price
              </span>
            )}
          </div>

          {onAddToBag ? (
            <button
              type="button"
              disabled={!product.inStock}
              onClick={() => onAddToBag(product)}
              className={`inline-flex h-10 items-center gap-1.5 rounded-full px-4 text-xs font-medium transition-all duration-200 disabled:cursor-not-allowed disabled:opacity-50 ${
                !product.inStock
                  ? 'bg-soft-beige text-charcoal-muted'
                  : isAddedToBag
                    ? 'bg-sage-green text-charcoal'
                    : 'bg-charcoal text-warm-white hover:bg-charcoal/90'
              }`}
            >
              {!product.inStock ? (
                <span>Out of Stock</span>
              ) : isAddedToBag ? (
                <>
                  <Check className="h-3.5 w-3.5" />
                  <span>Added</span>
                </>
              ) : (
                <>
                  <Plus className="h-3.5 w-3.5" />
                  <span>Add to Bag</span>
                </>
              )}
            </button>
          ) : (
            <Link
              to={`/product/${product.slug}`}
              className="inline-flex h-10 items-center rounded-full border border-charcoal/20 px-4 text-xs font-medium text-charcoal hover:bg-soft-beige transition-colors"
            >
              Details
            </Link>
          )}
        </div>
      </div>
    </article>
  );
}

