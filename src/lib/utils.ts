import { siteConfig } from "@/config/site";

/** Tiny className joiner (avoids an extra dependency). */
export function cn(...parts: Array<string | false | null | undefined>) {
  return parts.filter(Boolean).join(" ");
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
