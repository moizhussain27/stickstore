import type { Product } from "@/types/catalog";
import { COLORING_GROUP, MIN_COLORING_BOOKS, variantImage, variantSize } from "../promotions/engine.ts";

export { COLORING_GROUP, MIN_COLORING_BOOKS };

/**
 * All coloring books are one product: each variant is one book in one size
 * (`{ Book: "Naruto", Size: "A4" }`), and each book's photo has the book's name as its description.
 */
export const isColoringBooks = (p: Pick<Product, "promoGroup">) => p.promoGroup === COLORING_GROUP;

/** One book in one size, as it can be bought right now. */
export type BookOption = {
  variantId: string;
  variantName: string;
  options: Record<string, string>;
  price: number;
  max: number;
};

export type Book = { title: string; imageUrl: string | null; sizes: Record<string, BookOption> };

/** The books with the sizes each one comes in. */
export function coloringBooks(product: Product): { books: Book[]; sizes: string[] } {
  const books = new Map<string, Book>();
  const sizes = new Set<string>();
  for (const v of product.variants) {
    const price = v.price ?? product.basePrice;
    const max = v.trackStock ? v.stock : 500;
    const title = v.options.Book;
    const size = variantSize(v.options);
    if (!title || !size || price === null || max <= 0) continue;
    const book = books.get(title) ?? { title, imageUrl: variantImage(product, { Book: title })?.url ?? null, sizes: {} };
    book.sizes[size] = { variantId: v.id, variantName: v.name, options: v.options, price, max };
    books.set(title, book);
    sizes.add(size);
  }
  return { books: [...books.values()], sizes: [...sizes].sort() };
}
