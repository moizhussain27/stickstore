const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

/** Site-wide STICKSTORE configuration. Contact/social/currency read from env so they change without code edits. */
export const siteConfig = {
  name: "STICKSTORE",
  shortName: "STICKSTORE",
  description:
    "Custom posters, keychains, PVC cards, sticker packs, and coloring books by STICKSTORE. Printed in Karachi, Cash on Delivery across Pakistan.",
  url: siteUrl,
  currency: process.env.NEXT_PUBLIC_CURRENCY_CODE ?? "PKR",
  locale: process.env.NEXT_PUBLIC_LOCALE ?? "en-PK",
  /**
   * Meta (Facebook/Instagram) Pixel ID, for ads. Not a secret: every visitor's browser gets it.
   * Only the real store counts visits, so previews and test copies don't mix into the ad reports.
   */
  metaPixelId: process.env.NEXT_PUBLIC_META_PIXEL_ID || (siteUrl === "https://stickstore.pk" ? "1815707182836666" : ""),
  contact: {
    email: process.env.NEXT_PUBLIC_CONTACT_EMAIL ?? "",
    phone: process.env.NEXT_PUBLIC_CONTACT_PHONE ?? "",
    whatsapp: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "0318 0697935",
  },
  /** How long an order takes to arrive, shown on products, the bag, the order page and the delivery page. */
  deliveryTime: "3 to 8 days",
  social: [
    { label: "Instagram", href: process.env.NEXT_PUBLIC_INSTAGRAM_URL || "https://www.instagram.com/stickstore.pk/" },
    { label: "TikTok", href: process.env.NEXT_PUBLIC_TIKTOK_URL || "https://www.tiktok.com/@stickstore.pk" },
    { label: "Facebook", href: process.env.NEXT_PUBLIC_FACEBOOK_URL || "https://www.facebook.com/stickstore.pk" },
  ].filter((s) => s.href),
} as const;

export const mainNav = [
  { label: "Shop By", href: "/#shop-by" },
  { label: "Posters", href: "/category/posters" },
  { label: "Keychains", href: "/category/keychains-pvc-cards" },
  {
    label: "Stickers",
    href: "/category/sticker-packs",
    // Opens under Stickers, once the category has products.
    children: [
      { label: "Laminated Stickers", href: "/category/sticker-packs" },
      { label: "Name Slips", href: "/category/name-slips" },
    ],
  },
  // One product holds every book, so its own page opens right away.
  { label: "Coloring Books", href: "/product/coloring-book-pack" },
  { label: "Customized", href: "/customized" },
  { label: "About", href: "/about" },
] as const;
