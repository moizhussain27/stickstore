import { Suspense } from "react";
import { CartProvider } from "@/components/cart/cart-context";
import { Footer } from "@/components/layout/footer";
import { Header } from "@/components/layout/header";
import { WhatsAppButton } from "@/components/layout/whatsapp-button";
import { getCollections } from "@/lib/catalog/queries";

export default function StoreLayout({ children }: { children: React.ReactNode }) {
  return (
    <CartProvider>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-ink focus:px-4 focus:py-2 focus:text-card"
      >
        Skip to content
      </a>
      <Suspense fallback={<div className="h-16 md:h-[4.75rem]" aria-hidden />}>
        <HeaderWithThemes />
      </Suspense>
      <main id="main" className="flex-1 overflow-x-clip">
        {children}
      </main>
      <Footer />
      <WhatsAppButton />
    </CartProvider>
  );
}

/** Loads the (cached) theme collections for the header's "Themes" menu. */
async function HeaderWithThemes() {
  const collections = await getCollections();
  const themes = collections
    .filter((c) => !c.parentId)
    .map((c) => ({
      slug: c.slug,
      name: c.name,
      children: collections.filter((x) => x.parentId === c.id).map((x) => ({ slug: x.slug, name: x.name })),
    }));
  return <Header themes={themes} />;
}
