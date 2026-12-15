/**
 * Editorial homepage content. Product, category, price and offer DATA always comes from the
 * catalogue (src/lib/catalog/queries.ts) so the homepage stays in sync with the admin later.
 * This file only holds art direction and copy that has no place in the database.
 */

/** Per-category art direction for the scroll journey. Unknown slugs fall back to DB data. */
export const categoryArt: Record<string, { headline: string; image?: string; formatsLabel?: string }> = {
  "custom-posters": { headline: "Your photo, poster-sized.", formatsLabel: "Formats" },
  "keychains-pvc-cards": { headline: "Pocket-sized prints.", formatsLabel: "Options" },
  posters: { headline: "Ready to tape up.", formatsLabel: "Sizes" },
  "coloring-books": { headline: "Five books. Colors on us.", formatsLabel: "Pack" },
  "mix-packs": { headline: "A whole wall in one bundle.", formatsLabel: "Bundles" },
  "sticker-packs": { headline: "Stick them on everything.", formatsLabel: "Packs" },
};

/** Reasons to buy — every point reflects how the store actually works today. */
export const reasons = [
  {
    title: "Cash on Delivery",
    body: "Order now, pay when your prints arrive at your door. No card needed.",
  },
  {
    title: "Made from your photo",
    body: "Custom posters and keychains are printed from your own picture — share it on WhatsApp after you order.",
  },
  {
    title: "Offers that add up",
    body: "Buy 1 Get 1, Buy 10 Get 20, Buy 20 Get 45 on eligible items — your bag shows exactly what you’ve unlocked.",
  },
  {
    title: "A format for every space",
    body: "A4, A5, Wanted, Hexagon, laminated PVC cards, wall-sized mix packs and sticker packs.",
  },
] as const;

export type Testimonial = { quote: string; name: string; city?: string; product?: string };

/**
 * Real customer testimonials only. The section stays hidden while this list is empty.
 * Add genuine reviews here (or move them to the database later) and it appears automatically.
 */
export const testimonials: Testimonial[] = [];
