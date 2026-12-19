/** Wall mockups show the poster with the room around it; small thumbnails zoom in on the poster itself. */
export const posterZoom = (url: string | null | undefined) =>
  url?.includes("/catalog/posters/") ? "scale-[1.45] origin-[50%_20%]" : "";
