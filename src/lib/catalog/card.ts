import { isColoringBooks } from "@/lib/catalog/coloring-books";
import { isStickerSheet } from "@/lib/catalog/stickers";
import { SLIP_GROUP, SLIP_SET, SLIP_SET_PRICE, variantImage } from "@/lib/promotions/engine";
import { formatPrice } from "@/lib/utils";
import type { Collection, Product, ProductImage, ProductVariant, Promotion } from "@/types/catalog";

/** What a product card needs, and nothing else: a listing sends hundreds of these to the phone. */
export type CardProduct = Pick<
  Product,
  "id" | "slug" | "name" | "categorySlug" | "categoryName" | "basePrice" | "compareAtPrice" | "promoGroup" | "isCustomizable" | "isFeatured" | "isBestseller"
> & {
  images: Pick<ProductImage, "url" | "alt">[];
  variants: Pick<ProductVariant, "id" | "name" | "options" | "price" | "trackStock" | "stock">[];
  offerLabel: string | null;
  /** Main themes it belongs to (slugs), for the theme filter. */
  themes: string[];
  /** Everything else people search for, besides its name and category. */
  search: string;
};

export function offerLabelFor(productId: string, promotions: Promotion[]) {
  const promo = promotions.filter((p) => p.productIds.includes(productId)).sort((a, b) => a.buyQuantity - b.buyQuantity)[0];
  return promo ? `Buy ${promo.buyQuantity} Get ${promo.freeQuantity}` : null;
}

const sentences = (text: string | null) => (text ?? "").split(/(?<=[.!?])\s+/).filter(Boolean);

/** Trims products down to cards. Runs on the server. */
export function toCards(products: Product[], promotions: Promotion[], collections: Collection[] = []): CardProduct[] {
  // Sentences many products share ("Glossy, full-colour print…") don't help anyone search.
  const seen = new Map<string, number>();
  for (const p of products) for (const s of sentences(p.description)) seen.set(s, (seen.get(s) ?? 0) + 1);

  const names = new Map<string, Set<string>>();
  const mains = new Map<string, Set<string>>();
  const bySlug = new Map(collections.map((c) => [c.id, c]));
  const note = (map: Map<string, Set<string>>, id: string, value: string) => map.set(id, (map.get(id) ?? new Set()).add(value));
  for (const c of collections) {
    const parent = c.parentId ? bySlug.get(c.parentId) : undefined;
    for (const id of c.productIds) {
      note(names, id, c.name);
      if (parent) note(names, id, parent.name);
      note(mains, id, (parent ?? c).slug);
    }
  }

  return products.map((p) => {
    // Sheets and books open their own page, so their card shows only the first photo.
    const opensPage = isStickerSheet(p) || isColoringBooks(p);
    const images = opensPage ? p.images.slice(0, 1) : [...new Set([p.images[0], ...p.variants.map((v) => variantImage(p, v.options))])].filter((i) => i !== undefined);
    const onePrice = new Set(p.variants.map((v) => v.price ?? p.basePrice)).size === 1;
    const variants = opensPage && onePrice ? p.variants.slice(0, 1) : p.variants;
    return {
      id: p.id,
      slug: p.slug,
      name: p.name,
      categorySlug: p.categorySlug,
      categoryName: p.categoryName,
      basePrice: p.basePrice,
      compareAtPrice: p.compareAtPrice,
      promoGroup: p.promoGroup,
      isCustomizable: p.isCustomizable,
      isFeatured: p.isFeatured,
      isBestseller: p.isBestseller,
      images: images.map((i) => ({ url: i.url, alt: i.alt })),
      variants: variants.map((v) => ({ id: v.id, name: v.name, options: v.options, price: v.price, trackStock: v.trackStock, stock: v.stock })),
      offerLabel: p.promoGroup === SLIP_GROUP ? `Any ${SLIP_SET} for ${formatPrice(SLIP_SET * SLIP_SET_PRICE)}` : offerLabelFor(p.id, promotions),
      themes: [...(mains.get(p.id) ?? [])],
      search: [
        p.tagline ?? "",
        ...(names.get(p.id) ?? []),
        ...(opensPage ? p.variants.map((v) => v.name) : []),
        ...sentences(p.description).filter((s) => products.length < 20 || (seen.get(s) ?? 0) < 8),
      ]
        .filter(Boolean)
        .join("|"),
    };
  });
}
