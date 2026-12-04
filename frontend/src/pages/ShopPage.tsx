import { Layout } from '../components/layout/Layout';
import { ProductCatalogView } from '../components/product/ProductCatalogView';

export function ShopPage() {
  return (
    <Layout>
      <ProductCatalogView
        eyebrow="Complete Lineup"
        title="Shop All Products"
        description="Explore portable thermal printers, mini Bluetooth companions, label makers, thermal paper rolls, and protective accessories."
      />
    </Layout>
  );
}
