import { Suspense } from "react";
import { MetaPixel } from "@/components/analytics/meta-pixel";
import { CartProvider } from "@/components/cart/cart-context";
import { Footer } from "@/components/layout/footer";
import { Header } from "@/components/layout/header";
import { OfferBar } from "@/components/layout/offer-bar";
import { OfferPopup } from "@/components/layout/offer-popup";
import { WhatsAppButton } from "@/components/layout/whatsapp-button";
import { getWelcomeOffer } from "@/lib/catalog/welcome-offer";

export default async function StoreLayout({ children }: { children: React.ReactNode }) {
  const offer = await getWelcomeOffer();
  return (
    <CartProvider>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-ink focus:px-4 focus:py-2 focus:text-card"
      >
        Skip to content
      </a>
      <OfferBar offer={offer} />
      <Suspense fallback={<div className="h-16 md:h-[4.75rem]" aria-hidden />}>
        <Header />
      </Suspense>
      <main id="main" className="flex-1 overflow-x-clip">
        {children}
      </main>
      <Footer />
      <WhatsAppButton />
      <Suspense fallback={null}>
        <MetaPixel />
      </Suspense>
      {offer && (
        <Suspense fallback={null}>
          <OfferPopup offer={offer} />
        </Suspense>
      )}
    </CartProvider>
  );
}
