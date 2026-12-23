import { cacheLife, cacheTag } from "next/cache";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createPublicClient } from "@/lib/supabase/server";
import { mapStoreSettings, type StoreSettings } from "@/lib/store-settings";
import { seedCategories, seedProducts, seedPromotions } from "./seed-data";
import type { Category, Collection, Product, Promotion } from "@/types/catalog";

/**
 * Catalogue data access. All reads are cached ("use cache") and tagged `catalog`;
 * admin mutations call updateTag("catalog") to refresh. When Supabase is not
 * configured, the seed catalogue is served so the storefront can be previewed.
 */
export const CATALOG_TAG = "catalog";

const PRODUCT_SELECT = `
  id, slug, name, tagline, description, base_price, compare_at_price, promo_group,
  is_customizable, is_featured, is_bestseller, sort_order, category_id,
  category:categories!inner ( slug, name, is_active ),
  images:product_images ( id, url, alt, sort_order ),
  variants:product_variants ( id, name, sku, options, price, sort_order, is_active,
    inventory ( track_stock, quantity ) )
`;

type Row = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any

const num = (v: unknown) => (v === null || v === undefined ? null : Number(v));

/** The sticker pictures were cut again under the same names; the number makes phones fetch the new ones instead of the ones they saved. */
const freshPicture = (url: string) => (/^\/images\/stickers\/[^?]+$/.test(url) ? `${url}?v=2` : url);

function mapProduct(r: Row): Product {
  return {
    id: r.id,
    slug: r.slug,
    name: r.name,
    tagline: r.tagline,
    description: r.description,
    categoryId: r.category_id,
    categorySlug: r.category.slug,
    categoryName: r.category.name,
    basePrice: num(r.base_price),
    compareAtPrice: num(r.compare_at_price),
    promoGroup: r.promo_group,
    isCustomizable: r.is_customizable,
    isFeatured: r.is_featured,
    isBestseller: r.is_bestseller,
    images: (r.images ?? [])
      .map((i: Row) => ({ id: i.id, url: freshPicture(i.url), alt: i.alt, sortOrder: i.sort_order }))
      .sort((a: { sortOrder: number }, b: { sortOrder: number }) => a.sortOrder - b.sortOrder),
    variants: (r.variants ?? [])
      .filter((v: Row) => v.is_active)
      .map((v: Row) => {
        const inv = Array.isArray(v.inventory) ? v.inventory[0] : v.inventory;
        return {
          id: v.id,
          name: v.name,
          sku: v.sku,
          options: v.options ?? {},
          price: num(v.price),
          trackStock: inv?.track_stock ?? false,
          stock: inv?.quantity ?? 0,
          sortOrder: v.sort_order,
        };
      })
      .sort((a: { sortOrder: number }, b: { sortOrder: number }) => a.sortOrder - b.sortOrder),
  };
}

// ─── Local preview fallback (no Supabase) ───────────────────────────────────
function seedCatalog() {
  const categories: Category[] = seedCategories.map((c, i) => ({
    id: `cat_${c.slug}`,
    slug: c.slug,
    name: c.name,
    description: c.description,
    imageUrl: c.imageUrl,
    sortOrder: i,
    productCount: seedProducts.filter((p) => p.categorySlug === c.slug).length,
  }));
  const products: Product[] = seedProducts.map((p) => {
    const cat = categories.find((c) => c.slug === p.categorySlug)!;
    return {
      id: `prd_${p.slug}`,
      slug: p.slug,
      name: p.name,
      tagline: p.tagline,
      description: p.description,
      categoryId: cat.id,
      categorySlug: cat.slug,
      categoryName: cat.name,
      basePrice: null,
      compareAtPrice: null,
      promoGroup: p.promoGroup,
      isCustomizable: p.isCustomizable,
      isFeatured: p.isFeatured,
      isBestseller: p.isBestseller,
      images: p.images.map((img, i) => ({ id: `img_${p.slug}_${i}`, url: img.url, alt: img.alt, sortOrder: i })),
      variants: p.variants.map((v, i) => ({
        id: `var_${v.sku}`,
        name: v.name,
        sku: v.sku,
        options: v.options,
        price: null,
        trackStock: false,
        stock: 0,
        sortOrder: i,
      })),
    };
  });
  const promotions: Promotion[] = seedPromotions.map((pr, i) => ({
    id: `promo_${i}`,
    name: pr.name,
    description: null,
    buyQuantity: pr.buyQuantity,
    freeQuantity: pr.freeQuantity,
    productIds: pr.productSlugs.map((s) => `prd_${s}`),
  }));
  return { categories, products, promotions };
}

// ─── Public API ─────────────────────────────────────────────────────────────

/**
 * Categories not listed on the storefront. Custom posters are made in /customized instead;
 * their products stay active because Customized orders use them for pricing.
 */
const HIDDEN_CATEGORY_SLUGS = new Set(["custom-posters"]);
/** Blank products sold only through /customized: active for pricing, but not listed in the shop. */
const STUDIO_ONLY_SLUGS = new Set(["keychain-pvc-card"]);
export async function getCategories(): Promise<Category[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(CATALOG_TAG);
  if (!isSupabaseConfigured) return seedCatalog().categories.filter((c) => !HIDDEN_CATEGORY_SLUGS.has(c.slug));

  const { data, error } = await createPublicClient()
    .from("categories")
    .select("id, slug, name, description, image_url, sort_order, products(count)")
    .eq("is_active", true)
    .eq("products.is_active", true)
    .order("sort_order");
  if (error) throw new Error(`getCategories: ${error.message}`);
  return data
    .filter((c: Row) => !HIDDEN_CATEGORY_SLUGS.has(c.slug))
    .map((c: Row) => ({
      id: c.id,
      slug: c.slug,
      name: c.name,
      description: c.description,
      imageUrl: c.image_url,
      sortOrder: c.sort_order,
      productCount: c.products?.[0]?.count ?? 0,
    }));
}

export async function getProducts(): Promise<Product[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(CATALOG_TAG);
  if (!isSupabaseConfigured) return seedCatalog().products;

  const { data, error } = await createPublicClient()
    .from("products")
    .select(PRODUCT_SELECT)
    .eq("is_active", true)
    .eq("category.is_active", true)
    .order("sort_order");
  if (error) throw new Error(`getProducts: ${error.message}`);
  return data.map(mapProduct);
}

export async function getActivePromotions(): Promise<Promotion[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(CATALOG_TAG);
  if (!isSupabaseConfigured) return seedCatalog().promotions;

  const now = new Date().toISOString();
  const { data, error } = await createPublicClient()
    .from("promotions")
    .select("id, name, description, buy_quantity, free_quantity, starts_at, ends_at, promotion_products(product_id)")
    .eq("is_active", true)
    .order("sort_order");
  if (error) throw new Error(`getActivePromotions: ${error.message}`);
  return data
    .filter((p: Row) => (!p.starts_at || p.starts_at <= now) && (!p.ends_at || p.ends_at > now))
    .map((p: Row) => ({
      id: p.id,
      name: p.name,
      description: p.description,
      buyQuantity: p.buy_quantity,
      freeQuantity: p.free_quantity,
      endsAt: p.ends_at,
      productIds: (p.promotion_products ?? []).map((x: Row) => x.product_id),
    }));
}

/** Products shown in storefront listings (hidden categories are made in /customized instead). */
export function isListed(p: Product) {
  return !HIDDEN_CATEGORY_SLUGS.has(p.categorySlug) && !STUDIO_ONLY_SLUGS.has(p.slug);
}

export async function getFeaturedProducts(limit = 8) {
  return (await getProducts()).filter((p) => p.isFeatured && isListed(p)).slice(0, limit);
}

export async function getBestsellers(limit = 8) {
  return (await getProducts()).filter((p) => p.isBestseller && isListed(p)).slice(0, limit);
}

export async function getProductsByCategory(slug: string) {
  return (await getProducts()).filter((p) => p.categorySlug === slug);
}

export async function getProductBySlug(slug: string) {
  return (await getProducts()).find((p) => p.slug === slug) ?? null;
}

export async function getStoreSettings(): Promise<StoreSettings> {
  "use cache";
  cacheLife("hours");
  cacheTag(CATALOG_TAG);
  if (!isSupabaseConfigured) return mapStoreSettings(null);

  // "*" so this works both before and after the order-rules migration.
  const { data, error } = await createPublicClient().from("store_settings").select("*").eq("id", 1).maybeSingle();
  if (error) throw new Error(`getStoreSettings: ${error.message}`);
  return mapStoreSettings(data);
}

// ─── Themed collections (Cars, Anime → Dragon Ball …, Sports) ───────────────
/**
 * Active collections with their tagged product ids. Returns [] until the collections
 * migration (supabase/migrations/20261218000000_collections.sql) has been run, so the
 * storefront never breaks because of it.
 */
export async function getCollections(): Promise<Collection[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(CATALOG_TAG);
  if (!isSupabaseConfigured) return [];

  const supabase = createPublicClient();
  const [cols, links] = await Promise.all([
    supabase.from("collections").select("id, parent_id, slug, name, description, image_url, sort_order").eq("is_active", true).order("sort_order").order("name"),
    supabase.from("product_collections").select("product_id, collection_id"),
  ]);
  if (cols.error || !cols.data) return [];
  const byCollection = new Map<string, string[]>();
  for (const l of links.data ?? []) {
    const arr = byCollection.get(l.collection_id) ?? [];
    arr.push(l.product_id);
    byCollection.set(l.collection_id, arr);
  }
  return cols.data.map((c: Row) => ({
    id: c.id,
    parentId: c.parent_id,
    slug: c.slug,
    name: c.name,
    description: c.description,
    imageUrl: c.image_url,
    sortOrder: c.sort_order,
    productIds: byCollection.get(c.id) ?? [],
  }));
}

/** A collection, its children, and every product in it or its children. */
export async function getCollectionBySlug(slug: string) {
  const [collections, products] = await Promise.all([getCollections(), getProducts()]);
  const collection = collections.find((c) => c.slug === slug);
  if (!collection) return null;
  const children = collections.filter((c) => c.parentId === collection.id);
  const parent = collection.parentId ? (collections.find((c) => c.id === collection.parentId) ?? null) : null;
  const ids = new Set([collection, ...children].flatMap((c) => c.productIds));
  return { collection, parent, children, products: products.filter((p) => ids.has(p.id)) };
}
