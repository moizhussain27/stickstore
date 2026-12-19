/** What every product page in a category shows besides its own details. */
export type ProductExtras = {
  /** File name in /public/videos (with a matching "-cover.webp"). */
  video?: { name: string; label: string };
  sizeChart?: boolean;
  freeTape?: boolean;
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
