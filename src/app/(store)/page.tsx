import { CategoryGrid } from "@/components/home/category-grid";
import { Hero } from "@/components/home/hero";
import { OffersSection } from "@/components/home/offers-section";
import { ProductRail } from "@/components/home/product-rail";
import { Marquee } from "@/components/ui/marquee";
import { getActivePromotions, getCategories, getFeaturedProducts, getProducts } from "@/lib/catalog/queries";

export default async function HomePage() {
  const [categories, featured, promotions, products] = await Promise.all([
    getCategories(),
    getFeaturedProducts(8),
    getActivePromotions(),
    getProducts(),
  ]);

  const tapeItems = [
    ...promotions.map((p) => `Buy ${p.buyQuantity} get ${p.freeQuantity} free`),
    "Cash on delivery",
    "Custom posters from your photos",
  ];

  return (
    <>
      <Hero />

      {/* Crossed tape bands */}
      <div className="relative h-28 w-full overflow-hidden md:h-32" aria-label="Current offers">
        <Marquee
          items={["Posters", "Keychains", "Sticker packs", "Coloring books", "Mix packs", "Wanted posters"]}
          className="absolute -inset-x-6 top-8 rotate-[2deg] border-y-2 border-ink bg-ink py-3 font-display text-xl font-bold text-paper/80 md:text-2xl"
        />
        <Marquee
          items={tapeItems}
          className="absolute -inset-x-6 top-8 -rotate-[1.5deg] border-y-2 border-ink bg-tomato py-3 font-display text-xl font-extrabold uppercase tracking-[-0.02em] md:text-2xl"
        />
      </div>

      <CategoryGrid categories={categories} />
      <ProductRail id="featured" eyebrow="Featured" title="Fresh off the press." products={featured} promotions={promotions} />
      <OffersSection promotions={promotions} products={products} />
    </>
  );
}
