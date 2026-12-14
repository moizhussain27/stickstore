/** Site-wide configuration. Anything business-specific is read from env so it can change without code edits. */
export const siteConfig = {
  name: "Paper Riot",
  shortName: "Paper Riot",
  description:
    "Custom posters, keychains, sticker packs and coloring books. Pick a size, send your idea, and we'll print it. Cash on delivery.",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  currency: process.env.NEXT_PUBLIC_CURRENCY_CODE ?? "PKR",
  locale: process.env.NEXT_PUBLIC_LOCALE ?? "en-PK",
  contact: {
    email: process.env.NEXT_PUBLIC_CONTACT_EMAIL ?? "",
    phone: process.env.NEXT_PUBLIC_CONTACT_PHONE ?? "",
    whatsapp: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "",
  },
  // Only links with a configured URL are rendered.
  social: [
    { label: "Instagram", href: process.env.NEXT_PUBLIC_INSTAGRAM_URL ?? "" },
    { label: "TikTok", href: process.env.NEXT_PUBLIC_TIKTOK_URL ?? "" },
    { label: "Facebook", href: process.env.NEXT_PUBLIC_FACEBOOK_URL ?? "" },
  ].filter((s) => s.href),
} as const;

export const mainNav = [
  { label: "Shop all", href: "/shop" },
  { label: "Custom posters", href: "/category/custom-posters" },
  { label: "Stickers", href: "/category/sticker-packs" },
  { label: "Offers", href: "/#offers" },
  { label: "About", href: "/about" },
] as const;
