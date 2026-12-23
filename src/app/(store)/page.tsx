import type { Metadata } from "next";
import { BelowFold } from "@/components/home/below-fold";
import { BestsellerIndex } from "@/components/home/bestseller-index";
import { BrandIntro } from "@/components/home/brand-intro";
import { CategoryJourney, type JourneyPanel } from "@/components/home/category-journey";
import { FeaturedCollage, type ShowcaseProduct } from "@/components/home/featured-collage";
import { FinalCta } from "@/components/home/final-cta";
import { HeroScene } from "@/components/home/hero-scene";
import { RealPrints } from "@/components/home/real-prints";
import { OffersStack } from "@/components/home/offers-stack";
import { ShopBy, type ShopByTile } from "@/components/home/shop-by";
import { offerLabelFor } from "@/lib/catalog/card";
import { Testimonials } from "@/components/home/testimonials";
import { WhyUs } from "@/components/home/why-us";
import { categoryArt, chatScreenshots, testimonials } from "@/config/home";
import { themeArt } from "@/config/theme-art";
import { categoryFormats } from "@/lib/catalog/formats";
import { getActivePromotions, getBestsellers, getCategories, getCollections, getFeaturedProducts, getProducts, getStoreSettings } from "@/lib/catalog/queries";
import { isStickerSheet } from "@/lib/catalog/stickers";
import { JsonLd, storeLd } from "@/lib/seo";
import { formatPrice, fromPrice } from "@/lib/utils";
import type { Product, Promotion } from "@/types/catalog";

export const metadata: Metadata = { alternates: { canonical: "/" } };

/**
 * Homepage — a scroll-driven journey through the brand:
 * Hero → Brand intro → Category journey → Offers → Featured → Best sellers → Why us
 * → (Testimonials, when genuine ones exist) → Final CTA. The footer comes from StoreLayout.
 *
 * All product, category, price and offer data comes from the catalogue queries, so the
 * page updates automatically when the admin dashboard edits the catalogue later.
 */
export default async function HomePage() {
  const [categories, products, featured, bestsellers, promotions, collections, settings] = await Promise.all([
    getCategories(),
    getProducts(),
    getFeaturedProducts(6),
    getBestsellers(5),
    getActivePromotions(),
    getCollections(),
    getStoreSettings(),
  ]);

  const shopBy: ShopByTile[] = collections
    .filter((c) => !c.parentId)
    .map((c) => {
      const children = collections.filter((x) => x.parentId === c.id);
      const ids = new Set([c, ...children].flatMap((x) => x.productIds));
      const inTheme = products.filter((p) => ids.has(p.id));
      return {
        slug: c.slug,
        name: c.name,
        description: c.description,
        // The picture set in Admin, else the built-in poster for this theme; never guess from products.
        art: c.imageUrl ? { src: c.imageUrl } : (themeArt[c.slug] ?? null),
        count: inTheme.length,
        children: children.map((x) => ({ slug: x.slug, name: x.name })),
      };
    });

  const panels: JourneyPanel[] = categories.map((c) => {
    const inCategory = products.filter((p) => p.categorySlug === c.slug);
    const images = [...new Set(inCategory.flatMap((p) => p.images.map((i) => i.url)))];
    const art = categoryArt[c.slug];
    const main = art?.image ?? c.imageUrl ?? images[0] ?? "/images/hero-wall-collage.jpg";
    return {
      slug: c.slug,
      name: c.name,
      headline: art?.headline ?? inCategory[0]?.tagline ?? "",
      description: art?.description ?? c.description,
      image: main,
      extraImages: art?.extraImages ?? images.filter((src) => src !== main).slice(0, 2),
      formatsLabel: art?.formatsLabel ?? "Options",
      formats: categoryFormats(inCategory),
    };
  });

  // The big bundles are for posters and keychains; stickers have their own offer on their own page.
  const stickerIds = new Set(products.filter(isStickerSheet).map((p) => p.id));
  const bundles = promotions.filter((p) => p.productIds.some((id) => !stickerIds.has(id)));
  const offers = [...bundles]
    .sort((a, b) => a.buyQuantity - b.buyQuantity)
    .map((p) => ({ id: p.id, buy: p.buyQuantity, free: p.freeQuantity }));
  const eligibleIds = new Set(bundles.flatMap((p) => p.productIds));
  const anyOffer = new Set(promotions.flatMap((p) => p.productIds));
  const eligible = [
    ...categories
      .filter((c) => products.some((p) => p.categorySlug === c.slug && eligibleIds.has(p.id)))
      .map((c) => ({ name: c.name, href: `/category/${c.slug}` })),
    ...(products.some((p) => p.isCustomizable && eligibleIds.has(p.id)) ? [{ name: "Made from your photo", href: "/customized" }] : []),
  ];
  const excluded = categories
    .filter((c) => !products.some((p) => p.categorySlug === c.slug && anyOffer.has(p.id)))
    .map((c) => c.name);
  const forStickers = promotions.filter((p) => !bundles.includes(p)).sort((a, b) => a.buyQuantity - b.buyQuantity)[0];
  const stickerOffer = forStickers ? { buy: forStickers.buyQuantity, free: forStickers.freeQuantity } : null;
  const firstOffer = offers[0];

  return (
    <>
      <JsonLd data={storeLd} />
      <HeroScene offerLine={firstOffer ? `Buy ${firstOffer.buy} Get ${firstOffer.free} Free on eligible items` : null} />
      <RealPrints />
      <BelowFold>
        <BrandIntro />
        <CategoryJourney panels={panels} />
        <ShopBy tiles={shopBy} />
        <OffersStack offers={offers} eligible={eligible} excluded={excluded} stickerOffer={stickerOffer} />
        <FeaturedCollage products={featured.map((p) => toShowcase(p, promotions))} />
        <BestsellerIndex products={bestsellers.map((p) => toShowcase(p, promotions))} />
        <WhyUs codAdvance={settings.codAdvance} />
        <Testimonials items={testimonials} screenshots={chatScreenshots} />
        <FinalCta />
      </BelowFold>
    </>
  );
}

function toShowcase(p: Product, promotions: Promotion[]): ShowcaseProduct {
  const image = p.images[0];
  return {
    id: p.id,
    slug: p.slug,
    name: p.name,
    category: p.categoryName,
    image: image?.url ?? null,
    alt: image?.alt ?? p.name,
    price: formatPrice(fromPrice(p.basePrice, p.variants)),
    offer: offerLabelFor(p.id, promotions),
    custom: p.isCustomizable,
  };
}
