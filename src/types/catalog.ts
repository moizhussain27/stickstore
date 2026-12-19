export type Category = {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  imageUrl: string | null;
  sortOrder: number;
  productCount?: number;
};

export type ProductImage = {
  id: string;
  url: string;
  alt: string | null;
  sortOrder: number;
};

export type ProductVariant = {
  id: string;
  name: string;
  sku: string | null;
  /** e.g. { Chain: "With chain", Finish: "Laminated" } — drives the option pickers. */
  options: Record<string, string>;
  /** null → falls back to product.basePrice */
  price: number | null;
  trackStock: boolean;
  stock: number;
  sortOrder: number;
};

export type Product = {
  id: string;
  slug: string;
  name: string;
  tagline: string | null;
  description: string | null;
  categoryId: string;
  categorySlug: string;
  categoryName: string;
  /** null = price not set by admin yet → cannot be purchased */
  basePrice: number | null;
  compareAtPrice: number | null;
  /** Offer-eligibility type key. Free items only come from the same group. null = not eligible. */
  promoGroup: string | null;
  isCustomizable: boolean;
  isFeatured: boolean;
  isBestseller: boolean;
  images: ProductImage[];
  variants: ProductVariant[];
};

export type Promotion = {
  id: string;
  name: string;
  description: string | null;
  buyQuantity: number;
  freeQuantity: number;
  /** When the offer really ends (Admin → Offers); empty = no end date. */
  endsAt?: string | null;
  productIds: string[];
};

/** Themed collection (e.g. Anime → Dragon Ball). Sits alongside categories. */
export type Collection = {
  id: string;
  parentId: string | null;
  slug: string;
  name: string;
  description: string | null;
  imageUrl: string | null;
  sortOrder: number;
  /** Products tagged directly with this collection. */
  productIds: string[];
};
