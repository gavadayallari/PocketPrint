import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { Layout } from '../components/layout/Layout';
import { ProductCatalogView } from '../components/product/ProductCatalogView';
import { EmptyState } from '../components/ui/EmptyState';
import { ErrorState } from '../components/ui/ErrorState';
import { fetchCategories, fetchCategoryBySlug } from '../services/catalogApi';
import type { CategoryItem } from '../types';

export function CategoryPage() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();

  const [categories, setCategories] = useState<CategoryItem[]>([]);
  const [activeCategory, setActiveCategory] = useState<CategoryItem | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [notFound, setNotFound] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const loadCategoryData = useCallback(async () => {
    if (!slug) {
      setNotFound(true);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);
      setNotFound(false);

      const [categoryList, currentCategory] = await Promise.all([
        fetchCategories(),
        fetchCategoryBySlug(slug),
      ]);

      setCategories(categoryList);
      setActiveCategory(currentCategory);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to load category';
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
    loadCategoryData();
  }, [loadCategoryData]);

  if (loading) {
    return (
      <Layout>
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 animate-pulse space-y-6">
          <div className="h-8 w-48 rounded-full bg-soft-beige" />
          <div className="h-12 w-80 rounded-2xl bg-soft-beige" />
          <div className="h-5 w-full max-w-xl rounded-full bg-soft-beige" />
        </div>
      </Layout>
    );
  }

  if (error) {
    return (
      <Layout>
        <section className="mx-auto max-w-3xl px-4 py-20 sm:px-6 lg:px-8">
          <ErrorState message={error} onRetry={loadCategoryData} />
        </section>
      </Layout>
    );
  }

  if (notFound || !activeCategory) {
    return (
      <Layout>
        <section className="mx-auto max-w-3xl px-4 py-20 sm:px-6 lg:px-8">
          <EmptyState
            title="Category not found"
            description="This PocketPrint category slug does not exist in the catalog."
            actionLabel="Browse all products"
            onAction={() => navigate('/shop')}
          />
          <div className="mt-6 text-center">
            <Link
              to="/"
              className="inline-flex items-center gap-2 text-sm font-medium text-charcoal hover:text-charcoal-muted"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to Homepage
            </Link>
          </div>
        </section>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="border-b border-border-subtle/70 bg-soft-beige/40">
        <div className="mx-auto flex max-w-7xl items-center gap-2 overflow-x-auto px-4 py-3 sm:px-6 lg:px-8">
          <Link
            to="/shop"
            className="shrink-0 rounded-full border border-border-subtle bg-warm-white px-4 py-1.5 text-xs font-medium text-charcoal-muted hover:text-charcoal transition-colors"
          >
            All Categories
          </Link>
          {categories.map((category) => {
            const isCurrent = category.slug === activeCategory.slug;
            return (
              <Link
                key={category.id}
                to={`/category/${category.slug}`}
                className={`shrink-0 rounded-full px-4 py-1.5 text-xs font-medium transition-colors ${
                  isCurrent
                    ? 'bg-charcoal text-warm-white'
                    : 'border border-border-subtle bg-warm-white text-charcoal-muted hover:text-charcoal'
                }`}
              >
                {category.name}
              </Link>
            );
          })}
        </div>
      </div>

      <ProductCatalogView
        eyebrow={activeCategory.eyebrow}
        title={activeCategory.name}
        description={activeCategory.description}
        lockedCategory={activeCategory.slug}
      />
    </Layout>
  );
}
