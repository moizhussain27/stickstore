/** What every product page in a category shows besides its own details. */
export type ProductExtras = {
  /** File name in /public/videos (with a matching "-cover.webp"). */
  video?: { name: string; label: string };
  /** Where the size chart sits among the pictures: 2 = second, 3 = third. */
  sizeChart?: number;
  /** Size in words, for products without a size to choose. */
  size?: string;
  freeTape?: boolean;
};

export const SIZE_CHART = {
  id: "size-chart",
  url: "/images/size-chart.webp",
  alt: "Size chart. A4: 21 by 29.7 cm. A5: 14.8 by 21 cm. PVC card: 8.6 by 5.4 cm. Keychain: 5.4 by 8.6 cm.",
};

export const productExtras: Record<string, ProductExtras> = {
  posters: {
    video: { name: "poster-quality", label: "Close-up of our printed posters" },
    sizeChart: 2,
    freeTape: true,
  },
  "keychains-pvc-cards": {
    video: { name: "pvc-card-quality", label: "Close-up of our PVC cards and keychains" },
    // After both photos: with chain, without chain, then the chart.
    sizeChart: 3,
    size: "8.6 × 5.4 cm, like a bank card",
  },
  "sticker-packs": {
    // Longest side, measured on the A4 print sheets.
    size: "most stickers are about 7 to 14 cm long",
  },
  "name-slips": {
    size: "each slip is 8.2 × 3.9 cm, 17 on an A4 sheet",
  },
  "coloring-books": {
    video: { name: "coloring-book-quality", label: "Flipping through the pages of our coloring books, then the covers" },
    size: "A5, 14.8 × 21 cm",
  },
};
