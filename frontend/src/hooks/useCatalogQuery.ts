import { useMemo } from 'react';
import type { CategorySlug, Product, SortOption } from '../types';

export interface CatalogFilterState {
  searchQuery: string;
  selectedCategories: CategorySlug[];
  maxPrice: number;
  inStockOnly: boolean;
  sortBy: SortOption;
}

export function filterAndSortProducts(
  products: Product[],
  filters: CatalogFilterState
): Product[] {
  const normalizedQuery = filters.searchQuery.trim().toLowerCase();

  const filtered = products.filter((product) => {
    if (
      filters.selectedCategories.length > 0 &&
      !filters.selectedCategories.includes(product.category)
    ) {
      return false;
    }

    if (product.price > filters.maxPrice) {
      return false;
    }

    if (filters.inStockOnly && !product.inStock) {
      return false;
    }

    if (normalizedQuery) {
      const searchable = [
        product.name,
        product.subtitle,
        product.description,
        product.categoryLabel,
        ...product.highlights,
      ]
        .join(' ')
        .toLowerCase();

      if (!searchable.includes(normalizedQuery)) {
        return false;
      }
    }

    return true;
  });

  const sorted = [...filtered];
  switch (filters.sortBy) {
    case 'price-asc':
      sorted.sort((a, b) => a.price - b.price);
      break;
    case 'price-desc':
      sorted.sort((a, b) => b.price - a.price);
      break;
    case 'rating-desc':
      sorted.sort((a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount);
      break;
    case 'featured':
    default:
      break;
  }

  return sorted;
}

export function useFilteredCatalog(products: Product[], filters: CatalogFilterState): Product[] {
  return useMemo(() => filterAndSortProducts(products, filters), [products, filters]);
}

