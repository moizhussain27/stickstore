import type { Collection, Product, Promotion } from "@/types/catalog";
import { splitMixAndMatch, variantImage } from "../promotions/engine.ts";

/**
 * A sticker sheet is one product whose variants are its stickers, sold one by one. Its first
 * photo is the whole sheet; every sticker's own photo has the sticker's name as its description.
 */
export const STICKER_GROUP = "sticker";

export const isStickerSheet = (p: Pick<Product, "promoGroup">) => p.promoGroup === STICKER_GROUP;

/** One sticker as it goes in the bag. */
export type StickerLine = {
  productId: string;
  productSlug: string;
  productName: string;
  variantId: string;
  variantName: string;
  promoGroup: string;
  imageUrl: string | null;
  unitPrice: number;
  max: number;
};

/** The stickers of a sheet that can be bought right now. */
export function sheetStickers(sheet: Product): StickerLine[] {
  return sheet.variants.flatMap((v) => {
    const unitPrice = v.price ?? sheet.basePrice;
    const max = v.trackStock ? v.stock : 500;
    if (unitPrice === null || max <= 0) return [];
    return [{
      productId: sheet.id,
      productSlug: sheet.slug,
      productName: sheet.name,
      variantId: v.id,
      variantName: v.name,
      promoGroup: STICKER_GROUP,
      imageUrl: variantImage(sheet, v.options)?.url ?? null,
      unitPrice,
      max,
    }];
  });
}

/** What these stickers cost with the offer: the cheapest ones are the free ones. */
export function stickersCost(prices: number[], offers: Promotion[]) {
  const { free } = splitMixAndMatch(prices.length, offers);
  const full = prices.reduce((a, b) => a + b, 0);
  return { full, pay: full - [...prices].sort((a, b) => a - b).slice(0, free).reduce((a, b) => a + b, 0), free };
}

/**
 * Stickers to reach the minimum order with, the themes already in the bag first. Stickers in
 * the bag don't change the order, so tiles stay put while the customer taps them.
 */
export function topUpStickers(
  bag: { variantId: string }[],
  { products, collections }: { products: Product[]; collections: Collection[] },
  limit = 8,
): StickerLine[] {
  const sheets = products.filter(isStickerSheet);
  if (!sheets.length) return [];
  const inBag = new Set(bag.map((b) => b.variantId));
  const others = new Set(products.filter((p) => !isStickerSheet(p) && p.variants.some((v) => inBag.has(v.id))).map((p) => p.id));
  const themes = new Set(collections.filter((c) => c.productIds.some((id) => others.has(id))).map((c) => c.parentId ?? c.id));
  const liked = new Set(collections.filter((c) => themes.has(c.parentId ?? c.id)).flatMap((c) => c.productIds));

  // One from each sheet in turn, so the row shows a bit of everything.
  const take = (list: Product[]) => {
    const rows = list.map(sheetStickers);
    const longest = Math.max(0, ...rows.map((r) => r.length));
    return Array.from({ length: longest }, (_, i) => rows.flatMap((r) => r[i] ?? [])).flat();
  };
  return [...take(sheets.filter((s) => liked.has(s.id))), ...take(sheets.filter((s) => !liked.has(s.id)))].slice(0, limit);
}
