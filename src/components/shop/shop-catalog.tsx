"use client";

import { Search, SlidersHorizontal, Tag, X } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ProductGrid } from "@/components/product/product-grid";
import { choose } from "@/components/product/quick-add";
import { Button } from "@/components/ui/button";
import { cn, fromPrice } from "@/lib/utils";
import type { CardProduct } from "@/lib/catalog/card";
import type { Category } from "@/types/catalog";

const SORTS = {
  featured: "Featured",
  bestsellers: "Best Sellers",
  "name-asc": "Name A–Z",
  "price-asc": "Price Low–High",
  "price-desc": "Price High–Low",
};
type SortKey = keyof typeof SORTS;

/** Lowercase letters and digits only. */
const squash = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "");

type Params = { q: string; category: string; sort: string; offers: string; focus: string; size: string };

/**
 * Hands the filters in the address (?q=, ?category=…) to the listing. Kept apart so the listing
 * itself is in the page from the start instead of waiting for the address to be read.
 */
function AddressFilters({ onRead }: { onRead: (p: Params) => void }) {
  const get = useSearchParams();
  const [q, category, sort, offers, focus, size] = ["q", "category", "sort", "offers", "focus", "size"].map((k) => get.get(k) ?? "");
  useEffect(() => onRead({ q, category, sort, offers, focus, size }), [onRead, q, category, sort, offers, focus, size]);
  return null;
}

export function ShopCatalog({
  products,
  categories,
  lockedCategorySlug,
  themes = [],
}: {
  products: CardProduct[];
  categories: Category[];
  /** When rendered on /category/[slug], lock category filtering and show navigation links instead. */
  lockedCategorySlug?: string;
  /** Themes to filter a locked category by (Anime, Cars…). */
  themes?: { slug: string; name: string }[];
}) {
  const [query, setQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState(lockedCategorySlug ?? "all");
  const [theme, setTheme] = useState("all");
  const [offersOnly, setOffersOnly] = useState(false);
  const [sort, setSort] = useState<SortKey>("featured");
  const searchInputRef = useRef<HTMLInputElement>(null);

  const readAddress = useCallback(
    (p: Params) => {
      setQuery(p.q);
      if (!lockedCategorySlug) setSelectedCategory(categories.some((c) => c.slug === p.category) ? p.category : "all");
      setOffersOnly(p.offers === "1");
      setSort(p.sort in SORTS ? (p.sort as SortKey) : "featured");
      // "?size=A5" (from the offer) sets every card to that size.
      if (p.size) choose("Size", p.size);
      if (p.focus === "search") searchInputRef.current?.focus();
    },
    [categories, lockedCategorySlug],
  );

  // The offer filter only helps where some products have an offer and others don't.
  const offersVary = useMemo(() => new Set(products.map((p) => p.offerLabel !== null)).size > 1, [products]);

  // Each product's searchable text, letters and digits only, so "spider man", "spider-man"
  // and "spiderman" all find Spider-Man. Fields stay apart so a match can't run across two.
  const searchText = useMemo(
    () =>
      new Map(
        products.map((p) => [
          p.id,
          [p.name, p.categoryName, ...p.search.split("|"), ...p.variants.map((v) => v.name)].map(squash).join("|"),
        ]),
      ),
    [products],
  );

  const filtered = useMemo(() => {
    const words = query.toLowerCase().split(/[^\p{L}\p{N}]+/u).filter(Boolean);
    const whole = words.join("");
    const list = products.filter((p) => {
      if (selectedCategory !== "all" && p.categorySlug !== selectedCategory) return false;
      if (theme !== "all" && !p.themes.includes(theme)) return false;
      if (offersOnly && p.offerLabel === null) return false;
      if (!whole) return true;
      // Options carry the names people search for: each coloring book, sticker and character.
      const text = searchText.get(p.id) ?? "";
      return text.includes(whole) || words.every((w) => text.includes(w));
    });

    const sorted = [...list];
    sorted.sort((a, b) => {
      if (sort === "bestsellers") return Number(b.isBestseller) - Number(a.isBestseller);
      if (sort === "name-asc") return a.name.localeCompare(b.name);
      if (sort === "price-asc" || sort === "price-desc") {
        const pa = fromPrice(a.basePrice, a.variants);
        const pb = fromPrice(b.basePrice, b.variants);
        if (pa === null && pb === null) return 0;
        if (pa === null) return 1;
        if (pb === null) return -1;
        return sort === "price-asc" ? pa - pb : pb - pa;
      }
      return Number(b.isFeatured) - Number(a.isFeatured);
    });
    return sorted;
  }, [products, searchText, selectedCategory, theme, offersOnly, query, sort]);

  const hasActiveFilters = Boolean(query.trim() || (!lockedCategorySlug && selectedCategory !== "all") || theme !== "all" || offersOnly);

  const resetFilters = () => {
    setQuery("");
    if (!lockedCategorySlug) setSelectedCategory("all");
    setTheme("all");
    setOffersOnly(false);
    setSort("featured");
  };

  return (
    <div>
      <Suspense fallback={null}>
        <AddressFilters onRead={readAddress} />
      </Suspense>
      {/* Controls bar */}
      <div className="rounded-2xl border-2 border-ink bg-card p-4 shadow-sticker-sm sm:p-5">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          {/* Search input */}
          <div className="relative flex-1 lg:max-w-md">
            <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-ink-mute" />
            <label htmlFor="catalog-search" className="sr-only">
              Search products
            </label>
            <input
              ref={searchInputRef}
              id="catalog-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search posters, wanted, keychains, stickers..."
              className="h-11 w-full rounded-full border-2 border-ink bg-paper pl-11 pr-10 text-sm [&::-webkit-search-cancel-button]:hidden text-ink placeholder:text-ink-mute focus:bg-card focus:outline-none focus:ring-2 focus:ring-peel"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label="Clear search"
                className="absolute right-3 top-1/2 grid size-6 -translate-y-1/2 place-items-center rounded-full text-ink-mute hover:bg-ink/10 hover:text-ink"
              >
                <X className="size-3.5" />
              </button>
            )}
          </div>

          {/* Offer toggle + Sort */}
          <div className="flex flex-wrap items-center gap-2.5">
            {offersVary && (
              <button
                type="button"
                onClick={() => setOffersOnly((v) => !v)}
                aria-pressed={offersOnly}
                className={cn(
                  "inline-flex h-11 items-center gap-2 rounded-full border-2 border-ink px-4 font-display text-xs font-bold uppercase tracking-wider transition-colors",
                  offersOnly ? "bg-peel text-card" : "bg-paper text-ink hover:bg-ink hover:text-card",
                )}
              >
                <Tag className="size-3.5" />
                Offer Eligible
              </button>
            )}

            <div className="inline-flex h-11 items-center gap-2 rounded-full border-2 border-ink bg-paper px-3.5">
              <SlidersHorizontal className="size-3.5 text-ink-soft" />
              <label htmlFor="catalog-sort" className="sr-only">
                Sort products
              </label>
              <select
                id="catalog-sort"
                value={sort}
                onChange={(e) => setSort(e.target.value as SortKey)}
                className="bg-transparent pr-1 font-display text-xs font-bold text-ink focus:outline-none"
              >
                {Object.entries(SORTS).map(([value, label]) => (
                  <option key={value} value={value}>
                    Sort: {label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Themes of this category, or the categories */}
        <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-line pt-4">
          {lockedCategorySlug && themes.length > 1 ? (
            <div role="group" aria-label="Theme" className="flex flex-wrap gap-2">
              {[{ slug: "all", name: "All" }, ...themes].map((t) => (
                <button
                  key={t.slug}
                  type="button"
                  aria-pressed={theme === t.slug}
                  onClick={() => setTheme(t.slug)}
                  className={cn(
                    "min-h-10 rounded-full border-2 border-ink px-4 font-display text-sm font-bold transition-colors",
                    theme === t.slug ? "bg-ink text-card" : "bg-paper text-ink hover:bg-ink hover:text-card",
                  )}
                >
                  {t.name}
                </button>
              ))}
            </div>
          ) : lockedCategorySlug ? (
            <>
              <Link
                href="/shop"
                className="rounded-full border-2 border-ink bg-paper px-3.5 py-1.5 font-display text-xs font-bold transition-colors hover:bg-ink hover:text-card"
              >
                All Products
              </Link>
              {categories.map((cat) => (
                <Link
                  key={cat.id}
                  href={`/category/${cat.slug}`}
                  className={cn(
                    "rounded-full border-2 border-ink px-3.5 py-1.5 font-display text-xs font-bold transition-colors",
                    cat.slug === lockedCategorySlug
                      ? "bg-ink text-card"
                      : "bg-paper text-ink hover:bg-ink hover:text-card",
                  )}
                >
                  {cat.name}
                </Link>
              ))}
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={() => setSelectedCategory("all")}
                className={cn(
                  "rounded-full border-2 border-ink px-3.5 py-1.5 font-display text-xs font-bold transition-colors",
                  selectedCategory === "all"
                    ? "bg-ink text-card"
                    : "bg-paper text-ink hover:bg-ink hover:text-card",
                )}
              >
                All ({products.length})
              </button>
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedCategory(cat.slug)}
                  className={cn(
                    "rounded-full border-2 border-ink px-3.5 py-1.5 font-display text-xs font-bold transition-colors",
                    selectedCategory === cat.slug
                      ? "bg-ink text-card"
                      : "bg-paper text-ink hover:bg-ink hover:text-card",
                  )}
                >
                  {cat.name}
                </button>
              ))}
            </>
          )}
        </div>
      </div>

      {/* Results count */}
      <div className="mt-8 flex items-center justify-between gap-4">
        <p className="label text-ink-soft">
          Showing {filtered.length} {filtered.length === 1 ? "product" : "products"}
        </p>
        {hasActiveFilters && (
          <button
            type="button"
            onClick={resetFilters}
            className="font-display text-xs font-bold text-peel underline underline-offset-4"
          >
            Reset filters
          </button>
        )}
      </div>

      {/* Product grid */}
      {filtered.length > 0 ? (
        <div className="mt-6">
          {/* A new search or filter starts again from the first page. */}
          <ProductGrid key={`${query}|${selectedCategory}|${theme}|${offersOnly}|${sort}`} products={filtered} />
        </div>
      ) : (
        <div className="mt-10 rounded-3xl border-2 border-ink bg-card px-6 py-16 text-center shadow-sticker-sm">
          <p className="font-display text-2xl font-black">No matching products found.</p>
          <p className="mt-2 text-sm text-ink-soft">
            Try clearing your search or switching categories to explore the full STICKSTORE catalogue.
          </p>
          <Button onClick={resetFilters} className="mt-6" variant="ink">
            Reset all filters
          </Button>
        </div>
      )}
    </div>
  );
}
