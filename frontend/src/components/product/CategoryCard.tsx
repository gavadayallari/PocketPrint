import { ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { CategoryItem } from '../../types';

interface CategoryCardProps {
  category: CategoryItem;
  featured?: boolean;
}

export function CategoryCard({ category, featured = false }: CategoryCardProps) {
  return (
    <Link
      to={`/category/${category.slug}`}
      className={`group relative flex flex-col justify-between overflow-hidden rounded-3xl border border-border-subtle/80 bg-soft-beige/65 transition-all duration-300 hover:-translate-y-1 hover:shadow-(--shadow-soft) ${
        featured ? 'md:col-span-2 md:row-span-2' : ''
      }`}
    >
      <div
        className={`relative w-full overflow-hidden bg-soft-beige ${
          featured ? 'aspect-[16/11] md:aspect-[16/12]' : 'aspect-[4/3]'
        }`}
      >
        <img
          src={category.image}
          alt={category.name}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
        />
      </div>

      <div className="flex items-end justify-between gap-4 p-5 sm:p-6 bg-warm-white/90 backdrop-blur-xs border-t border-border-subtle/60">
        <div className="space-y-1">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-sage-dark">
            {category.eyebrow}
          </p>
          <h3 className="font-display text-lg sm:text-xl font-semibold text-charcoal">
            {category.name}
          </h3>
          <p className="text-xs sm:text-sm text-charcoal-muted line-clamp-2 max-w-md">
            {category.description}
          </p>
        </div>

        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-border-subtle bg-warm-white text-charcoal transition-all duration-200 group-hover:bg-charcoal group-hover:text-warm-white">
          <ArrowUpRight className="h-4 w-4" />
        </span>
      </div>
    </Link>
  );
}

