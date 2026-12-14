/** Site-wide STICKSTORE configuration. Contact/social/currency read from env so they change without code edits. */
export const siteConfig = {
  name: "STICKSTORE",
  shortName: "STICKSTORE",
  description:
    "Custom posters, keychains, PVC cards, mix packs, sticker packs, and coloring books by STICKSTORE. Bold prints delivered with Cash on Delivery.",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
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
  { label: "Custom Posters", href: "/category/custom-posters" },
  { label: "Keychains", href: "/category/keychains-pvc-cards" },
  { label: "Stickers", href: "/category/sticker-packs" },
  { label: "Mix Packs", href: "/category/mix-packs" },
  { label: "Offers", href: "/#offers" },
  { label: "About", href: "/about" },
] as const;
