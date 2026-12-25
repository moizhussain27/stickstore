import { Suspense } from "react";
import { MetaPixel } from "@/components/analytics/meta-pixel";
import { CartProvider } from "@/components/cart/cart-context";
import { Footer } from "@/components/layout/footer";
import { Header, type ThemeNavItem } from "@/components/layout/header";
import { OfferBar } from "@/components/layout/offer-bar";
import { OfferPopup } from "@/components/layout/offer-popup";
import { WhatsAppButton } from "@/components/layout/whatsapp-button";
import { getCategories, getCollections } from "@/lib/catalog/queries";
import { getWelcomeOffer } from "@/lib/catalog/welcome-offer";
import { siteConfig } from "@/config/site";

export default async function StoreLayout({ children }: { children: React.ReactNode }) {
  const offer = await getWelcomeOffer();
  return (
    <CartProvider>
      {siteConfig.metaPixelId && (
        <Suspense fallback={null}>
          <MetaPixel id={siteConfig.metaPixelId} />
        </Suspense>
      )}
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-ink focus:px-4 focus:py-2 focus:text-card"
      >
        Skip to content
      </a>
      <OfferBar offer={offer} />
      <Suspense fallback={<div className="h-16 md:h-[4.75rem]" aria-hidden />}>
        <StoreHeader />
      </Suspense>
      <main id="main" className="flex-1 overflow-x-clip">
        {children}
      </main>
      <Footer />
      <WhatsAppButton />
      {offer && (
        <Suspense fallback={null}>
          <OfferPopup offer={offer} />
        </Suspense>
      )}
    </CartProvider>
  );
}

/** The header with its "Shop By" menu of themes (collections), and the categories that have products. */
async function StoreHeader() {
  const [categories, collections] = await Promise.all([getCategories(), getCollections()]);
  const hasProducts = (id: string): boolean =>
    collections.some((c) => (c.id === id && c.productIds.length > 0) || (c.parentId === id && hasProducts(c.id)));
  const themes: ThemeNavItem[] = collections
    .filter((c) => !c.parentId && hasProducts(c.id))
    .map((t) => ({
      slug: t.slug,
      name: t.name,
      children: collections.filter((c) => c.parentId === t.id && hasProducts(c.id)).map((c) => ({ slug: c.slug, name: c.name })),
    }));
  const stocked = categories.filter((c) => (c.productCount ?? 1) > 0).map((c) => `/category/${c.slug}`);
  return <Header themes={themes} stocked={stocked} />;
}
