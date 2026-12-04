import type { ReactNode } from 'react';
import { AnnouncementBar } from './AnnouncementBar';
import { Navbar } from './Navbar';
import { Footer } from './Footer';
import { useStorePreview } from '../../context/StorePreviewContext';

interface LayoutProps {
  children: ReactNode;
  cartCount?: number;
  wishlistCount?: number;
}

export function Layout({ children, cartCount, wishlistCount }: LayoutProps) {
  const store = useStorePreview();

  return (
    <div className="flex min-h-screen flex-col bg-warm-white text-charcoal">
      <AnnouncementBar />
      <Navbar
        cartCount={cartCount ?? store.bagCount}
        wishlistCount={wishlistCount ?? store.wishlistCount}
      />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}
