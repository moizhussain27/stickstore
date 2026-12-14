/**
 * Initial catalogue. Single source of truth for:
 *  - supabase/seed.sql (generated via `npm run db:seed-sql`)
 *  - the local preview fallback used when Supabase env vars are not set.
 *
 * Prices are intentionally null — they are set by the admin. Keep this file import-free
 * so the seed generator can run it with plain Node.
 */

export type SeedVariant = { name: string; sku: string; options: Record<string, string> };
export type SeedProduct = {
  slug: string;
  categorySlug: string;
  name: string;
  tagline: string;
  description: string;
  promoGroup: string | null;
  isCustomizable: boolean;
  isFeatured: boolean;
  isBestseller: boolean;
  images: { url: string; alt: string }[];
  variants: SeedVariant[];
};

export const seedCategories = [
  {
    slug: "custom-posters",
    name: "Custom Posters",
    description: "Your photo, your idea, your wall. A4, A5, Wanted and Hexagon.",
    imageUrl: "/images/custom-portrait.jpg",
  },
  {
    slug: "keychains-pvc-cards",
    name: "Keychains & PVC Cards",
    description: "Pocket-sized prints. With or without chain, normal or laminated.",
    imageUrl: "/images/keychain-card.jpg",
  },
  {
    slug: "posters",
    name: "Posters",
    description: "Ready-made designs in A4 and A5.",
    imageUrl: "/images/poster-flowers.jpg",
  },
  {
    slug: "mix-packs",
    name: "Mix Packs",
    description: "Cover a whole wall in one go. 21, 50 or 100 posters.",
    imageUrl: "/images/mix-pack.jpg",
  },
  {
    slug: "sticker-packs",
    name: "Sticker Packs",
    description: "Laptops, bottles, notebooks. 50 or 100 stickers a pack.",
    imageUrl: "/images/sticker-pack.jpg",
  },
  {
    slug: "coloring-books",
    name: "Coloring Books",
    description: "A pack of five books, with colors thrown in free.",
    imageUrl: "/images/coloring-books.jpg",
  },
] as const;

const std = (sku: string): SeedVariant[] => [{ name: "Standard", sku, options: {} }];

export const seedProducts: SeedProduct[] = [
  {
    slug: "custom-a4-poster",
    categorySlug: "custom-posters",
    name: "Custom A4 Poster",
    tagline: "Send a photo, get a poster.",
    description:
      "Any photo or design printed on A4 (21 × 29.7 cm). Great for portraits, pets, album covers and inside jokes. You'll share your image after placing the order.",
    promoGroup: "custom-a4",
    isCustomizable: true,
    isFeatured: true,
    isBestseller: true,
    images: [{ url: "/images/custom-portrait.jpg", alt: "Custom A4 portrait poster taped to a wall" }],
    variants: std("CP-A4"),
  },
  {
    slug: "custom-a5-poster",
    categorySlug: "custom-posters",
    name: "Custom A5 Poster",
    tagline: "Small size, same punch.",
    description:
      "Your image printed on A5 (14.8 × 21 cm). Perfect for desks, shelves and grid walls.",
    promoGroup: "custom-a5",
    isCustomizable: true,
    isFeatured: false,
    isBestseller: true,
    images: [{ url: "/images/a5-poster.jpg", alt: "Two A5 prints side by side" }],
    variants: std("CP-A5"),
  },
  {
    slug: "custom-wanted-poster",
    categorySlug: "custom-posters",
    name: "Custom Wanted Poster",
    tagline: "Put your friend on the most-wanted list.",
    description:
      "Old-west style wanted poster with your photo, a name and a reward of your choice. Birthday gift sorted.",
    promoGroup: "wanted",
    isCustomizable: true,
    isFeatured: true,
    isBestseller: true,
    images: [{ url: "/images/wanted-poster.jpg", alt: "Wanted poster featuring a cat in a cowboy hat" }],
    variants: std("CP-WANTED"),
  },
  {
    slug: "custom-hexagon-poster",
    categorySlug: "custom-posters",
    name: "Custom Hexagon Poster",
    tagline: "Build a honeycomb wall.",
    description:
      "Hexagon-cut prints that tile together. Mix your photos or go with a theme.",
    promoGroup: "hexagon",
    isCustomizable: true,
    isFeatured: true,
    isBestseller: false,
    images: [{ url: "/images/hexagon-posters.jpg", alt: "Five hexagon posters arranged as a honeycomb" }],
    variants: std("CP-HEX"),
  },
  {
    slug: "keychain-pvc-card",
    categorySlug: "keychains-pvc-cards",
    name: "Keychain / PVC Card",
    tagline: "Your design, on your keys.",
    description:
      "Sturdy PVC card printed both sides. Choose with or without a ball chain, and normal or laminated finish.",
    promoGroup: "keychain",
    isCustomizable: true,
    isFeatured: true,
    isBestseller: true,
    images: [{ url: "/images/keychain-card.jpg", alt: "PVC card keychains with ball chains" }],
    variants: [
      { name: "With chain · Normal", sku: "KC-CH-N", options: { Chain: "With chain", Finish: "Normal" } },
      { name: "With chain · Laminated", sku: "KC-CH-L", options: { Chain: "With chain", Finish: "Laminated" } },
      { name: "Without chain · Normal", sku: "KC-NC-N", options: { Chain: "Without chain", Finish: "Normal" } },
      { name: "Without chain · Laminated", sku: "KC-NC-L", options: { Chain: "Without chain", Finish: "Laminated" } },
    ],
  },
  {
    slug: "a4-poster",
    categorySlug: "posters",
    name: "A4 Poster",
    tagline: "Ready to tape up.",
    description: "Pick from our designs, printed on A4 (21 × 29.7 cm).",
    promoGroup: "a4",
    isCustomizable: false,
    isFeatured: true,
    isBestseller: true,
    images: [
      { url: "/images/poster-flowers.jpg", alt: "Flower market A4 poster on a shelf" },
      { url: "/images/a4-poster.jpg", alt: "Sunrise mountains A4 poster" },
    ],
    variants: std("P-A4"),
  },
  {
    slug: "a5-poster",
    categorySlug: "posters",
    name: "A5 Poster",
    tagline: "Little prints for tight spots.",
    description: "Pick from our designs, printed on A5 (14.8 × 21 cm).",
    promoGroup: "a5",
    isCustomizable: false,
    isFeatured: false,
    isBestseller: false,
    images: [{ url: "/images/a5-poster.jpg", alt: "Tiger and wave A5 posters" }],
    variants: std("P-A5"),
  },
  {
    slug: "coloring-book-pack",
    categorySlug: "coloring-books",
    name: "Coloring Book Pack",
    tagline: "Five books. Colors on us.",
    description:
      "A pack of 5 coloring books with a set of colors included free. Animals, space, ocean and more.",
    promoGroup: null,
    isCustomizable: false,
    isFeatured: true,
    isBestseller: false,
    images: [{ url: "/images/coloring-books.jpg", alt: "Stack of five coloring books with crayons" }],
    variants: [{ name: "Pack of 5 + free colors", sku: "CB-5", options: {} }],
  },
  {
    slug: "mix-pack-21",
    categorySlug: "mix-packs",
    name: "Mix Pack — 21 Posters",
    tagline: "A4 + A5 + A6 in one bundle.",
    description: "21 assorted posters across A4, A5 and A6 sizes. A full wall starter kit.",
    promoGroup: null,
    isCustomizable: false,
    isFeatured: true,
    isBestseller: true,
    images: [{ url: "/images/mix-pack.jpg", alt: "Bundle of assorted posters tied with string" }],
    variants: [{ name: "21 posters (A4 + A5 + A6)", sku: "MIX-21", options: {} }],
  },
  {
    slug: "mix-pack-50",
    categorySlug: "mix-packs",
    name: "Mix Pack — 50 Posters",
    tagline: "For the bigger wall.",
    description: "50 assorted posters. Enough for a room makeover.",
    promoGroup: null,
    isCustomizable: false,
    isFeatured: false,
    isBestseller: false,
    images: [{ url: "/images/mix-pack.jpg", alt: "Bundle of assorted posters tied with string" }],
    variants: [{ name: "50 posters", sku: "MIX-50", options: {} }],
  },
  {
    slug: "mix-pack-100",
    categorySlug: "mix-packs",
    name: "Mix Pack — 100 Posters",
    tagline: "Go all in.",
    description: "100 assorted posters. Floor to ceiling, and some left over.",
    promoGroup: null,
    isCustomizable: false,
    isFeatured: false,
    isBestseller: false,
    images: [{ url: "/images/mix-pack.jpg", alt: "Bundle of assorted posters tied with string" }],
    variants: [{ name: "100 posters", sku: "MIX-100", options: {} }],
  },
  {
    slug: "sticker-pack",
    categorySlug: "sticker-packs",
    name: "Sticker Pack",
    tagline: "Stick them on everything.",
    description: "Die-cut vinyl stickers in a mixed pack. Choose 50 or 100.",
    promoGroup: null,
    isCustomizable: false,
    isFeatured: true,
    isBestseller: true,
    images: [{ url: "/images/sticker-pack.jpg", alt: "Stickers spilling out of a kraft envelope" }],
    variants: [
      { name: "50 stickers", sku: "ST-50", options: { Pack: "50 stickers" } },
      { name: "100 stickers", sku: "ST-100", options: { Pack: "100 stickers" } },
    ],
  },
];

/** Offers as specified by the business. Applied only to the listed products. */
const eligible = [
  "custom-a4-poster",
  "custom-a5-poster",
  "custom-wanted-poster",
  "custom-hexagon-poster",
  "keychain-pvc-card",
  "a4-poster",
  "a5-poster",
];

export const seedPromotions = [
  { name: "Buy 1 Get 1 Free", buyQuantity: 1, freeQuantity: 1, productSlugs: eligible },
  { name: "Buy 10 Get 20 Free", buyQuantity: 10, freeQuantity: 20, productSlugs: eligible },
  { name: "Buy 20 Get 45 Free", buyQuantity: 20, freeQuantity: 45, productSlugs: eligible },
];
