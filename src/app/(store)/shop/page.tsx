import type { Metadata } from "next";
import { Suspense } from "react";
import { ShopCatalog } from "@/components/shop/shop-catalog";
import { getActivePromotions, getCategories, getProducts, isListed } from "@/lib/catalog/queries";

export const metadata: Metadata = {
  title: "Shop All",
  description:
    "Explore STICKSTORE custom posters, keychains, PVC cards, ready-made posters, coloring books, mix packs, and sticker packs.",
};

export default async function ShopPage() {
  const [products, categories, promotions] = await Promise.all([
    getProducts(),
    getCategories(),
    getActivePromotions(),
  ]);

  return (
    <section className="container-x pb-24 pt-10 md:pb-32 md:pt-14">
      <header className="mb-10 max-w-2xl">
        <p className="label mb-3 text-peel">Catalogue</p>
        <h1 className="text-[clamp(2.4rem,5.5vw,4.4rem)] font-black">Shop STICKSTORE.</h1>
        <p className="mt-4 text-base leading-relaxed text-ink-soft">
          Custom prints, keychains, wall bundles, sticker packs, and coloring books — filter by category or search directly below.
        </p>
      </header>

      <Suspense
        fallback={
          <div className="grid grid-cols-2 gap-5 md:grid-cols-3 xl:grid-cols-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="aspect-[4/5] animate-pulse rounded-2xl bg-paper-deep" />
            ))}
          </div>
        }
      >
        <ShopCatalog products={products.filter(isListed)} categories={categories} promotions={promotions} />
      </Suspense>
    </section>
  );
}
