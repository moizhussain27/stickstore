import type { Metadata } from "next";
import { ShopCatalog } from "@/components/shop/shop-catalog";
import { toCards } from "@/lib/catalog/card";
import { getActivePromotions, getCategories, getCollections, getProducts, isListed } from "@/lib/catalog/queries";

export const metadata: Metadata = {
  title: "Shop All",
  alternates: { canonical: "/shop" },
  description:
    "Explore STICKSTORE custom posters, keychains, PVC cards, ready-made posters, coloring books, and sticker packs.",
};

export default async function ShopPage() {
  const [products, categories, promotions, collections] = await Promise.all([
    getProducts(),
    getCategories(),
    getActivePromotions(),
    getCollections(),
  ]);

  return (
    <section className="container-x pb-24 pt-10 md:pb-32 md:pt-14">
      <header className="mb-10 max-w-2xl">
        <p className="label mb-3 text-peel">Catalogue</p>
        <h1 className="text-[clamp(2.4rem,5.5vw,4.4rem)] font-black">Shop STICKSTORE.</h1>
        <p className="mt-4 text-base leading-relaxed text-ink-soft">
          Custom prints, keychains, sticker packs, and coloring books — filter by category or search directly below.
        </p>
      </header>

      <ShopCatalog products={toCards(products.filter(isListed), promotions, collections)} categories={categories} />
    </section>
  );
}
