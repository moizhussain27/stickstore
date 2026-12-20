import type { Product } from "@/types/catalog";
import { BOOK_SET, BOOK_SET_PRICE, COLORING_GROUP, bookPrice, variantImage } from "../promotions/engine.ts";

export { BOOK_SET, BOOK_SET_PRICE, COLORING_GROUP, bookPrice };

/** What an order with BOOK_SET or more coloring books comes with. */
export const FREE_WITH_BOOKS = "12-piece color box";
/** Boxes come in different designs and the customer can't choose, so say it wherever the box is offered. */
export const FREE_BOX_NOTE = "Box design is random.";

/**
 * All coloring books are one product: each variant is one book (`{ Book: "Naruto" }`), and
 * each book's photo has the book's name as its description.
 */
export const isColoringBooks = (p: Pick<Product, "promoGroup">) => p.promoGroup === COLORING_GROUP;

export type Book = { variantId: string; title: string; imageUrl: string | null; price: number; max: number };

/** The books that can be bought right now. */
export function coloringBooks(product: Product): Book[] {
  return product.variants.flatMap((v) => {
    const price = v.price ?? product.basePrice;
    const max = v.trackStock ? v.stock : 500;
    if (price === null || max <= 0) return [];
    return [{ variantId: v.id, title: v.name, imageUrl: variantImage(product, v.options)?.url ?? null, price, max }];
  });
}
