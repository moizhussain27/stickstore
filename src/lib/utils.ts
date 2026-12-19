import { siteConfig } from "@/config/site";

/** Tiny className joiner (avoids an extra dependency). */
export function cn(...parts: Array<string | false | null | undefined>) {
  return parts.filter(Boolean).join(" ");
}

/** Random id for the browser. `crypto.randomUUID` is missing on older phones and on plain http. */
export function uid() {
  return typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 12)}`;
}

const money = new Intl.NumberFormat(siteConfig.locale, {
  style: "currency",
  currency: siteConfig.currency,
  maximumFractionDigits: 0,
});

export function formatPrice(amount: number | null | undefined) {
  return amount === null || amount === undefined ? null : money.format(amount);
}

/** Lowest purchasable price for a product (variant price overrides base price). */
export function fromPrice(basePrice: number | null, variants: { price: number | null }[]) {
  const prices = variants.map((v) => v.price ?? basePrice).filter((p): p is number => p !== null);
  return prices.length ? Math.min(...prices) : null;
}

/**
 * The crossed-out old price for a product at `price`, or null. The old price belongs to the
 * product's main price, so sizes/options with their own price don't show it.
 */
export function oldPrice(product: { basePrice: number | null; compareAtPrice: number | null }, price: number | null) {
  const { basePrice, compareAtPrice } = product;
  return price !== null && price === basePrice && compareAtPrice !== null && compareAtPrice > price ? compareAtPrice : null;
}
