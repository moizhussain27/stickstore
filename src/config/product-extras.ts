/** What every product page in a category shows besides its own details. */
export type ProductExtras = {
  /** File name in /public/videos (with a matching "-cover.webp"). */
  video?: { name: string; label: string };
  /** Shows the size chart as the second picture. */
  sizeChart?: boolean;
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
    sizeChart: true,
    freeTape: true,
  },
  "keychains-pvc-cards": {
    video: { name: "pvc-card-quality", label: "Close-up of our PVC cards and keychains" },
    sizeChart: true,
  },
};
