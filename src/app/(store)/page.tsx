import { CategoryGrid } from "@/components/home/category-grid";
import { Hero } from "@/components/home/hero";
import { MixPacksSection } from "@/components/home/mix-packs-section";
import { NewsletterSection } from "@/components/home/newsletter-section";
import { OffersSection } from "@/components/home/offers-section";
import { ProductRail } from "@/components/home/product-rail";
import { ReviewsSection } from "@/components/home/reviews-section";
import { SocialGallery } from "@/components/home/social-gallery";
import { Marquee } from "@/components/ui/marquee";
import {
  getActivePromotions,
  getBestsellers,
  getCategories,
  getFeaturedProducts,
  getProducts,
  getProductsByCategory,
} from "@/lib/catalog/queries";

export default async function HomePage() {
  const [categories, featured, bestsellers, mixPacks, promotions, products] = await Promise.all([
    getCategories(),
    getFeaturedProducts(8),
    getBestsellers(4),
    getProductsByCategory("mix-packs"),
    getActivePromotions(),
    getProducts(),
  ]);

  const tapeItems = [
    ...promotions.map((p) => `Buy ${p.buyQuantity} Get ${p.freeQuantity} Free`),
    "Cash on Delivery",
    "Custom Posters & Keychains",
  ];

  return (
    <>
      {/* 1. Animated Hero */}
      <Hero />

      {/* Crossed STICKSTORE tape marquees */}
      <div className="relative h-28 w-full overflow-hidden md:h-32" aria-label="Store highlights">
        <Marquee
          items={["Custom Posters", "Keychains & PVC Cards", "Sticker Packs", "Mix Packs", "Coloring Books", "Wanted Posters"]}
          className="absolute -inset-x-6 top-8 rotate-[2deg] border-y-2 border-ink bg-ink py-3 font-display text-lg font-extrabold uppercase tracking-wide text-card/85 md:text-xl"
        />
        <Marquee
          items={tapeItems}
          className="absolute -inset-x-6 top-8 -rotate-[1.5deg] border-y-2 border-ink bg-peel py-3 font-display text-lg font-black uppercase tracking-wide text-card md:text-xl"
        />
      </div>

      {/* 2. Featured Products */}
      <ProductRail
        id="featured"
        eyebrow="Featured"
        title="Fresh off the press."
        products={featured}
        promotions={promotions}
      />

      {/* 3. Shop by Category */}
      <CategoryGrid categories={categories} />

      {/* 4. Special Offers */}
      <OffersSection promotions={promotions} products={products} />

      {/* 5. Best Sellers */}
      <ProductRail
        id="bestsellers"
        eyebrow="Best Sellers"
        title="What everyone’s sticking up."
        products={bestsellers}
        promotions={promotions}
        href="/shop?sort=featured"
        linkLabel="See all best sellers"
        className="border-b-2 border-ink bg-card/70"
      />

      {/* 6. Mix Packs */}
      <MixPacksSection packs={mixPacks} />

      {/* 7. Customer Reviews */}
      <ReviewsSection />

      {/* 8. Social Media Gallery */}
      <SocialGallery />

      {/* 9. Newsletter (10. Footer rendered by StoreLayout) */}
      <NewsletterSection />
    </>
  );
}
