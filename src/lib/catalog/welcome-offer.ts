import { GENERAL_LISTINGS, SMALLEST_BUNDLE } from "@/lib/cart/fill-bag";
import { offerGroupFor, offerGroupLabel, variantSize } from "@/lib/promotions/engine";
import { getActivePromotions, getProducts, getStoreSettings } from "./queries";

export type WelcomeOffer = {
  id: string;
  buy: number;
  free: number;
  total: number;
  /** e.g. "A5 posters" */
  label: string;
  /** What `total` of them cost without the offer, and with it. */
  was: number;
  now: number;
  href: string;
  /** Only when the offer has a real end date in Admin; drives the countdown. */
  endsAt: string | null;
  freeShippingOver: number | null;
};

/**
 * The offer shown in the top bar and the welcome popup: the live 30-poster bundle, at the
 * lowest real poster price. Null when no such offer is running.
 */
export async function getWelcomeOffer(): Promise<WelcomeOffer | null> {
  const [products, promotions, settings] = await Promise.all([
    getProducts(),
    getActivePromotions(),
    getStoreSettings(),
  ]);
  const promo = promotions.find((p) => p.buyQuantity + p.freeQuantity === SMALLEST_BUNDLE);
  if (!promo) return null;
  const options = products
    .filter((p) => p.categorySlug === "posters" && !p.isCustomizable && !GENERAL_LISTINGS.has(p.slug) && promo.productIds.includes(p.id))
    .flatMap((p) =>
      p.variants.flatMap((v) => {
        const price = v.price ?? p.basePrice;
        return price === null || (v.trackStock && v.stock <= 0) ? [] : [{ price, type: offerGroupFor(p.promoGroup, v.options), size: variantSize(v.options) }];
      }),
    );
  if (!options.length) return null;
  const cheapest = options.reduce((a, b) => (b.price < a.price ? b : a));
  return {
    id: promo.id,
    buy: promo.buyQuantity,
    free: promo.freeQuantity,
    total: SMALLEST_BUNDLE,
    label: offerGroupLabel(cheapest.type, "posters"),
    was: SMALLEST_BUNDLE * cheapest.price,
    now: promo.buyQuantity * cheapest.price,
    href: `/category/posters${cheapest.size ? `?size=${encodeURIComponent(cheapest.size)}` : ""}`,
    endsAt: promo.endsAt ?? null,
    freeShippingOver: settings.freeShippingThreshold,
  };
}
