/**
 * The public address of the shop, used for link previews (WhatsApp, Facebook) and the sitemap.
 * NEXT_PUBLIC_SITE_URL wins; on Vercel we fall back to the production domain Vercel provides,
 * so a missing env var never makes previews point at localhost.
 */
function resolveSiteUrl(): string {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (explicit) return explicit.replace(/\/+$/, "");
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim() || process.env.VERCEL_URL?.trim();
  if (vercel) return `https://${vercel.replace(/^https?:\/\//, "").replace(/\/+$/, "")}`;
  return "http://localhost:3000";
}

/** Site-wide STICKSTORE configuration. Contact/social/currency read from env so they change without code edits. */
export const siteConfig = {
  name: "STICKSTORE",
  shortName: "STICKSTORE",
  description:
    "Custom posters, keychains, PVC cards, mix packs, sticker packs, and coloring books by STICKSTORE. Bold prints delivered with Cash on Delivery.",
  url: resolveSiteUrl(),
  currency: process.env.NEXT_PUBLIC_CURRENCY_CODE ?? "PKR",
  locale: process.env.NEXT_PUBLIC_LOCALE ?? "en-PK",
  contact: {
    email: process.env.NEXT_PUBLIC_CONTACT_EMAIL ?? "",
    phone: process.env.NEXT_PUBLIC_CONTACT_PHONE ?? "",
    whatsapp: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "",
  },
  social: [
    { label: "Instagram", href: process.env.NEXT_PUBLIC_INSTAGRAM_URL ?? "" },
    { label: "TikTok", href: process.env.NEXT_PUBLIC_TIKTOK_URL ?? "" },
    { label: "Facebook", href: process.env.NEXT_PUBLIC_FACEBOOK_URL ?? "" },
  ].filter((s) => s.href),
} as const;

export const mainNav = [
  { label: "Shop All", href: "/shop" },
  { label: "Shop By", href: "/#shop-by" },
  { label: "Customized", href: "/customized" },
  { label: "Mix Packs", href: "/category/mix-packs" },
  { label: "About", href: "/about" },
] as const;
