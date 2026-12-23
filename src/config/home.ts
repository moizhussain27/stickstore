/**
 * Editorial homepage content. Product, category, price and offer DATA always comes from the
 * catalogue (src/lib/catalog/queries.ts) so the homepage stays in sync with the admin later.
 * This file only holds art direction and copy that has no place in the database.
 */

/**
 * Per-category art direction for the scroll journey. Unknown slugs fall back to DB data.
 * Pictures here are real: our own photos of printed posters and our product shots, never stock.
 */
export const categoryArt: Record<
  string,
  { headline: string; description?: string; image?: string; extraImages?: string[]; formatsLabel?: string }
> = {
  "custom-posters": { headline: "Your photo, poster-sized.", formatsLabel: "Formats" },
  "keychains-pvc-cards": {
    headline: "Your favourite character, on your keys.",
    description: "With or without chain. Normal Rs 550, laminated Rs 700.",
    image: "/images/journey/keychain-luffy.webp",
    extraImages: ["/images/journey/keychain-gojo.webp", "/images/journey/keychain-itachi.webp"],
    formatsLabel: "Options",
  },
  posters: {
    headline: "Ready to tape up.",
    image: "/images/journey/posters-main.webp",
    extraImages: ["/images/journey/posters-wanted.webp", "/images/journey/posters-one-piece.webp"],
    formatsLabel: "Sizes",
  },
  "coloring-books": { headline: "Pick five. Colors are free.", formatsLabel: "Books" },
  "mix-packs": { headline: "A whole wall in one bundle.", formatsLabel: "Bundles" },
  "sticker-packs": {
    headline: "Stick them on everything.",
    description: "Laminated die-cut stickers. Rs 100 each, or any 5 for Rs 400.",
    image: "/images/stickers/all.webp?v=2",
    extraImages: ["/images/stickers/naruto-laminated-sticker-sheet/sheet.webp?v=2", "/images/stickers/doraemon-laminated-sticker-sheet/bottle.webp?v=2"],
    formatsLabel: "Sheets",
  },
  "name-slips": {
    headline: "Your name on every book.",
    description: "17 slips on a sheet for Rs 200, or any 5 sheets for Rs 900.",
    image: "/images/name-slips/naruto/copies.webp",
    extraImages: ["/images/name-slips/cartoon-and-superheroes/sheet.webp", "/images/name-slips/one-piece/close.webp"],
    formatsLabel: "Designs",
  },
};

/** Reasons to buy — every point reflects how the store actually works today. */
export const reasons = [
  {
    icon: "cash",
    title: "Cash on Delivery",
    body: "Order now, pay the rider in cash when your prints arrive. No card needed.",
  },
  {
    icon: "photo",
    title: "Made from your photo",
    body: "Custom posters and keychains are printed from your own picture — share it on WhatsApp after you order.",
  },
  {
    icon: "offer",
    title: "Offers that add up",
    body: "Buy 1 Get 1, Buy 10 Get 20, Buy 20 Get 45 on eligible items — your bag shows exactly what you’ve unlocked.",
  },
  {
    icon: "format",
    title: "A format for every space",
    body: "A4, A5, Wanted, Hexagon, laminated PVC cards and laminated sticker packs.",
  },
] as const;

/** How an order goes, start to finish. */
export const orderSteps = ["Pick it", "Order it", "Pay at your door", "Stick it"] as const;

/** Whole chat screenshots exactly as a customer sent them (no names or numbers in view). */
export type ChatScreenshot = { src: string; alt: string; width: number; height: number };

export const chatScreenshots: ChatScreenshot[] = [
  { src: "/images/reviews/chat-01.webp", alt: "A customer's chat: a photo of One Piece posters spread on the floor, then the messages: Amazing quality. So many things under 1k. I will surely order again.", width: 720, height: 643 },
];

/** A real customer message (WhatsApp, Instagram or TikTok) with the photo they sent of their parcel. */
export type Testimonial = { quote: string; photo: string; alt: string };

/**
 * Real customer messages only, in the customer's own words ("…" marks a cut). Never add names,
 * numbers or profile pictures here. The section stays hidden while this list is empty.
 */
export const testimonials: Testimonial[] = [
  { photo: "/images/reviews/review-10.webp", quote: "As expected 21 masterpieces the quality is great thank you stick store for this", alt: "A stack of anime posters on a table" },
  { photo: "/images/reviews/review-06.webp", quote: "Love the quality of the posters and quick service love it", alt: "Three One Piece wanted posters" },
  { photo: "/images/reviews/review-15.webp", quote: "Another 30 masterpieces … You gave me too much double tape … I love this quality", alt: "A wanted poster with keychains on top" },
  { photo: "/images/reviews/review-12.webp", quote: "Great Printing AND Thanks for the freebies Will be back", alt: "One Punch Man and Bleach PVC cards" },
  { photo: "/images/reviews/review-08.webp", quote: "Just received man. They are so amazing. Also thank you for the freebies", alt: "Five posters in clear sleeves" },
  { photo: "/images/reviews/review-13.webp", quote: "Quality ✅ packaging ✅ size ✅ quantity ✅ over all the best stickers in ALL PAKISTAN", alt: "Rows of anime stickers laid out on a bed" },
  { photo: "/images/reviews/review-03.webp", quote: "I received it today and looking Pretty Good Thank you for hard work", alt: "Jujutsu Kaisen posters and a card" },
  { photo: "/images/reviews/review-09.webp", quote: "the poster quality was just amazing. Love the freebies future mein bih apsay hi longi", alt: "Two anime posters and a thank-you card" },
  { photo: "/images/reviews/review-14.webp", quote: "Finally received … Love it … Thank you soo much … I waited for this so long", alt: "Posters, stickers and keychains from one parcel" },
  { photo: "/images/reviews/review-04.webp", quote: "I've received my parcel......and I really love them......and thanks for the freebies", alt: "Anime posters from a parcel" },
  { photo: "/images/reviews/review-11.webp", quote: "Received today … Loved em", alt: "Posters and stickers spread on a rug" },
  { photo: "/images/reviews/review-01.webp", quote: "loved the quality … Esy chezein apse hi order krunga", alt: "Two Solo Leveling posters" },
];
