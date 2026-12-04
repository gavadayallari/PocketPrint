import { useSearchParams } from 'react-router-dom';
import { Layout } from '../components/layout/Layout';
import { ProductCatalogView } from '../components/product/ProductCatalogView';

export function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const query = searchParams.get('q') ?? '';

  function handleQuerySync(nextValue: string) {
    if (nextValue.trim()) {
      setSearchParams({ q: nextValue }, { replace: true });
    } else {
      setSearchParams({}, { replace: true });
    }
  }

  return (
    <Layout>
      <ProductCatalogView
        eyebrow="Catalog Search"
        title={query.trim() ? `Results for "${query.trim()}"` : 'Search PocketPrint'}
        description="Search across portable thermal printers, mini Bluetooth printers, label makers, thermal paper rolls, and accessories."
        initialSearchQuery={query}
        onSearchQueryChange={handleQuerySync}
      />
    </Layout>
  );
}
