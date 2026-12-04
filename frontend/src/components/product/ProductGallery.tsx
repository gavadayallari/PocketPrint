import { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface ProductGalleryProps {
  images: string[];
  productName: string;
  badge?: string;
}

export function ProductGallery({ images, productName, badge }: ProductGalleryProps) {
  const [activeIndex, setActiveIndex] = useState(0);

  const safeImages = images.length > 0 ? images : ['/images/hero-printer.jpg'];
  const currentIndex = activeIndex < safeImages.length ? activeIndex : 0;

  function goPrevious() {
    setActiveIndex((prev) => (prev === 0 ? safeImages.length - 1 : prev - 1));
  }

  function goNext() {
    setActiveIndex((prev) => (prev === safeImages.length - 1 ? 0 : prev + 1));
  }

  return (
    <div className="space-y-4">
      {/* Main Studio Frame */}
      <div className="group relative aspect-[4/4.1] w-full overflow-hidden rounded-[2rem] border border-border-subtle bg-soft-beige/70 shadow-(--shadow-soft)">
        <img
          src={safeImages[currentIndex]}
          alt={`${productName} studio view ${currentIndex + 1}`}
          className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
        />

        {badge && (
          <span className="absolute left-5 top-5 rounded-full bg-charcoal px-3.5 py-1 text-xs font-medium text-warm-white shadow-xs">
            {badge}
          </span>
        )}

        {safeImages.length > 1 && (
          <>
            <button
              type="button"
              onClick={goPrevious}
              aria-label="Previous product image"
              className="absolute left-4 top-1/2 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-full border border-border-subtle bg-warm-white/85 text-charcoal backdrop-blur-sm transition-all hover:bg-warm-white"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={goNext}
              aria-label="Next product image"
              className="absolute right-4 top-1/2 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-full border border-border-subtle bg-warm-white/85 text-charcoal backdrop-blur-sm transition-all hover:bg-warm-white"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
            <span className="absolute bottom-4 right-4 rounded-full bg-warm-white/85 px-3 py-1 text-[11px] font-medium text-charcoal backdrop-blur-sm">
              {currentIndex + 1} / {safeImages.length}
            </span>
          </>
        )}
      </div>

      {/* Thumbnail Strip */}
      {safeImages.length > 1 && (
        <div className="grid grid-cols-4 gap-3 sm:gap-4" role="group" aria-label="Product thumbnails">
          {safeImages.map((src, idx) => {
            const isSelected = idx === currentIndex;
            return (
              <button
                key={`${src}-${idx}`}
                type="button"
                onClick={() => setActiveIndex(idx)}
                aria-label={`View image ${idx + 1} of ${productName}`}
                aria-pressed={isSelected}
                className={`aspect-square overflow-hidden rounded-2xl border bg-soft-beige/60 transition-all ${
                  isSelected
                    ? 'border-charcoal ring-2 ring-charcoal/20'
                    : 'border-border-subtle opacity-75 hover:opacity-100'
                }`}
              >
                <img
                  src={src}
                  alt={`${productName} thumbnail ${idx + 1}`}
                  className="h-full w-full object-cover"
                />
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

