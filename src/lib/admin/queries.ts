import "server-only";

import { mapStoreSettings } from "@/lib/store-settings";
import { createClient } from "@/lib/supabase/server";
import { requireAdmin } from "./auth";

/**
 * Admin reads. Always uncached (fresh), always through the signed-in session so RLS
 * (is_admin) applies on top of requireAdmin(). Never uses the service-role key.
 */
type Row = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any

async function db() {
  await requireAdmin();
  return createClient();
}

const num = (v: unknown) => (v === null || v === undefined ? null : Number(v));

// ─── types ──────────────────────────────────────────────────────────────────
export type AdminCategory = {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  imageUrl: string | null;
  sortOrder: number;
  isActive: boolean;
  productCount: number;
};

export type AdminVariant = {
  id: string;
  name: string;
  sku: string | null;
  options: Record<string, string>;
  price: number | null;
  sortOrder: number;
  isActive: boolean;
  trackStock: boolean;
  stock: number;
};

export type AdminImage = { id: string; url: string; storagePath: string | null; alt: string | null; sortOrder: number };

export type AdminProduct = {
  id: string;
  slug: string;
  name: string;
  tagline: string | null;
  description: string | null;
  categoryId: string;
  categoryName: string;
  basePrice: number | null;
  compareAtPrice: number | null;
  promoGroup: string | null;
  isCustomizable: boolean;
  isFeatured: boolean;
  isBestseller: boolean;
  isActive: boolean;
  sortOrder: number;
  images: AdminImage[];
  variants: AdminVariant[];
  orderCount: number;
};

export type AdminPromotion = {
  id: string;
  name: string;
  description: string | null;
  buyQuantity: number;
  freeQuantity: number;
  isActive: boolean;
  startsAt: string | null;
  endsAt: string | null;
  sortOrder: number;
  productIds: string[];
};

export type OrderStatus = "pending" | "confirmed" | "processing" | "shipped" | "delivered" | "cancelled";
export const ORDER_STATUSES: OrderStatus[] = ["pending", "confirmed", "processing", "shipped", "delivered", "cancelled"];

export type AdminOrderSummary = {
  id: string;
  orderNumber: string;
  status: OrderStatus;
  customerName: string;
  phone: string;
  city: string;
  total: number;
  paymentMethod: string;
  itemCount: number;
  createdAt: string;
};

export type AdminOrderItem = {
  id: string;
  productId: string | null;
  productName: string;
  variantName: string | null;
  promoGroup: string | null;
  unitPrice: number;
  quantity: number;
  freeQuantity: number;
  lineTotal: number;
  customization: Record<string, unknown> | null;
};

export type AdminOrder = AdminOrderSummary & {
  whatsapp: string | null;
  email: string | null;
  address: string;
  postalCode: string | null;
  notes: string | null;
  /** "manual" = typed in by the shop on the New order page. */
  source: string;
  subtotal: number;
  discountTotal: number;
  shippingTotal: number;
  updatedAt: string;
  items: AdminOrderItem[];
};

// ─── mappers ────────────────────────────────────────────────────────────────
function mapVariant(v: Row): AdminVariant {
  const inv = Array.isArray(v.inventory) ? v.inventory[0] : v.inventory;
  return {
    id: v.id,
    name: v.name,
    sku: v.sku,
    options: v.options ?? {},
    price: num(v.price),
    sortOrder: v.sort_order,
    isActive: v.is_active,
    trackStock: inv?.track_stock ?? false,
    stock: inv?.quantity ?? 0,
  };
}

function mapProduct(r: Row): AdminProduct {
  return {
    id: r.id,
    slug: r.slug,
    name: r.name,
    tagline: r.tagline,
    description: r.description,
    categoryId: r.category_id,
    categoryName: r.category?.name ?? "—",
    basePrice: num(r.base_price),
    compareAtPrice: num(r.compare_at_price),
    promoGroup: r.promo_group,
    isCustomizable: r.is_customizable,
    isFeatured: r.is_featured,
    isBestseller: r.is_bestseller,
    isActive: r.is_active,
    sortOrder: r.sort_order,
    images: (r.images ?? [])
      .map((i: Row) => ({ id: i.id, url: i.url, storagePath: i.storage_path, alt: i.alt, sortOrder: i.sort_order }))
      .sort((a: AdminImage, b: AdminImage) => a.sortOrder - b.sortOrder),
    variants: (r.variants ?? []).map(mapVariant).sort((a: AdminVariant, b: AdminVariant) => a.sortOrder - b.sortOrder),
    orderCount: r.order_items?.[0]?.count ?? 0,
  };
}

const PRODUCT_SELECT = `
  id, slug, name, tagline, description, category_id, base_price, compare_at_price, promo_group,
  is_customizable, is_featured, is_bestseller, is_active, sort_order,
  category:categories ( name ),
  images:product_images ( id, url, storage_path, alt, sort_order ),
  variants:product_variants ( id, name, sku, options, price, sort_order, is_active, inventory ( track_stock, quantity ) ),
  order_items ( count )
`;

// ─── catalogue ──────────────────────────────────────────────────────────────
export async function listCategories(): Promise<AdminCategory[]> {
  const supabase = await db();
  const { data, error } = await supabase
    .from("categories")
    .select("id, slug, name, description, image_url, sort_order, is_active, products ( count )")
    .order("sort_order")
    .order("name");
  if (error) throw new Error(error.message);
  return data.map((c: Row) => ({
    id: c.id,
    slug: c.slug,
    name: c.name,
    description: c.description,
    imageUrl: c.image_url,
    sortOrder: c.sort_order,
    isActive: c.is_active,
    productCount: c.products?.[0]?.count ?? 0,
  }));
}

export async function listProducts(): Promise<AdminProduct[]> {
  const supabase = await db();
  const { data, error } = await supabase.from("products").select(PRODUCT_SELECT).order("sort_order").order("name");
  if (error) throw new Error(error.message);
  return data.map(mapProduct);
}

export async function getProduct(id: string): Promise<AdminProduct | null> {
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
  const supabase = await db();
  const { data, error } = await supabase.from("products").select(PRODUCT_SELECT).eq("id", id).maybeSingle();
  if (error) throw new Error(error.message);
  return data ? mapProduct(data) : null;
}

export async function listPromotions(): Promise<AdminPromotion[]> {
  const supabase = await db();
  const { data, error } = await supabase
    .from("promotions")
    .select("id, name, description, buy_quantity, free_quantity, is_active, starts_at, ends_at, sort_order, promotion_products ( product_id )")
    .order("sort_order")
    .order("buy_quantity");
  if (error) throw new Error(error.message);
  return data.map((p: Row) => ({
    id: p.id,
    name: p.name,
    description: p.description,
    buyQuantity: p.buy_quantity,
    freeQuantity: p.free_quantity,
    isActive: p.is_active,
    startsAt: p.starts_at,
    endsAt: p.ends_at,
    sortOrder: p.sort_order,
    productIds: (p.promotion_products ?? []).map((x: Row) => x.product_id),
  }));
}

export async function getStoreSettings() {
  const supabase = await db();
  const { data } = await supabase.from("store_settings").select("*").eq("id", 1).maybeSingle();
  return {
    ...mapStoreSettings(data),
    // Raw values, so half-filled bank details still show in the form.
    bankName: (data?.bank_name as string | null | undefined) ?? "",
    bankAccountTitle: (data?.bank_account_title as string | null | undefined) ?? "",
    bankAccountNumber: (data?.bank_account_number as string | null | undefined) ?? "",
    updatedAt: (data?.updated_at as string | undefined) ?? null,
  };
}

// ─── orders ─────────────────────────────────────────────────────────────────
function mapSummary(o: Row): AdminOrderSummary {
  return {
    id: o.id,
    orderNumber: o.order_number,
    status: o.status,
    customerName: o.customer_name,
    phone: o.phone,
    city: o.city,
    total: Number(o.total),
    paymentMethod: o.payment_method ?? "cod",
    itemCount: (o.order_items ?? []).reduce((s: number, i: Row) => s + (i.quantity ?? 0), 0),
    createdAt: o.created_at,
  };
}

export const ORDERS_PAGE_SIZE = 25;

export async function listOrders({ q, status, page = 1 }: { q?: string; status?: string; page?: number }) {
  const supabase = await db();
  let query = supabase
    .from("orders")
    .select("id, order_number, status, payment_method, customer_name, phone, city, total, created_at, order_items ( quantity )", { count: "exact" })
    .order("created_at", { ascending: false });

  if (status && (ORDER_STATUSES as string[]).includes(status)) query = query.eq("status", status);
  const term = (q ?? "").trim().replace(/[%,()*]/g, " ").trim();
  if (term) {
    const like = `%${term}%`;
    const digits = term.replace(/\D/g, "");
    const parts = [`order_number.ilike.${like}`, `customer_name.ilike.${like}`, `phone.ilike.${like}`];
    if (digits.length >= 4 && digits !== term) parts.push(`phone.ilike.%${digits}%`);
    query = query.or(parts.join(","));
  }
  const from = (Math.max(1, page) - 1) * ORDERS_PAGE_SIZE;
  const { data, error, count } = await query.range(from, from + ORDERS_PAGE_SIZE - 1);
  if (error) throw new Error(error.message);
  return { orders: data.map(mapSummary), total: count ?? 0 };
}

export type OrderChoice = { variantId: string; name: string; variant: string | null; price: number | null };

/** Everything on sale, one row per size/type, for the New order page. */
export async function listOrderChoices(): Promise<OrderChoice[]> {
  const supabase = await db();
  const rows: Row[] = [];
  for (let from = 0; ; from += 1000) {
    const { data, error } = await supabase
      .from("products")
      .select("id, name, base_price, variants:product_variants ( id, name, price, sort_order, is_active )")
      .eq("is_active", true)
      .order("name")
      .order("id")
      .range(from, from + 999);
    if (error) throw new Error(error.message);
    rows.push(...data);
    if (data.length < 1000) break;
  }
  return rows.flatMap((p) => {
    const active = (p.variants ?? []).filter((v: Row) => v.is_active).sort((a: Row, b: Row) => a.sort_order - b.sort_order);
    return active.map((v: Row) => ({
      variantId: v.id as string,
      name: p.name as string,
      variant: active.length > 1 ? (v.name as string) : null,
      price: num(v.price ?? p.base_price),
    }));
  });
}

export async function getOrder(id: string): Promise<AdminOrder | null> {
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
  const supabase = await db();
  const { data: o, error } = await supabase
    .from("orders")
    .select(
      `id, order_number, status, payment_method, customer_name, phone, whatsapp, email, address, city, postal_code, notes, source,
       subtotal, discount_total, shipping_total, total, created_at, updated_at,
       order_items ( id, product_id, product_name, variant_name, promo_group, unit_price, quantity, free_quantity, line_total, customization )`,
    )
    .eq("id", id)
    .maybeSingle();
  if (error) throw new Error(error.message);
  if (!o) return null;
  return {
    ...mapSummary(o),
    whatsapp: o.whatsapp,
    email: o.email,
    address: o.address,
    postalCode: o.postal_code,
    notes: o.notes,
    source: o.source,
    subtotal: Number(o.subtotal),
    discountTotal: Number(o.discount_total),
    shippingTotal: Number(o.shipping_total),
    updatedAt: o.updated_at,
    items: (o.order_items ?? []).map((i: Row) => ({
      id: i.id,
      productId: i.product_id,
      productName: i.product_name,
      variantName: i.variant_name,
      promoGroup: i.promo_group,
      unitPrice: Number(i.unit_price),
      quantity: i.quantity,
      freeQuantity: i.free_quantity,
      lineTotal: Number(i.line_total),
      customization: i.customization,
    })),
  };
}

// ─── dashboard ──────────────────────────────────────────────────────────────
export type DashboardData = {
  stats: {
    totalOrders: number;
    revenue: number;
    deliveredRevenue: number;
    orders30d: number;
    revenue30d: number;
    byStatus: Partial<Record<OrderStatus, number>>;
  } | null;
  statsError: string | null;
  recent: AdminOrderSummary[];
  unpriced: { id: string; name: string }[];
  lowStock: { productId: string; productName: string; variantName: string; stock: number }[];
};

export async function getDashboard(): Promise<DashboardData> {
  const supabase = await db();
  const [statsRes, recentRes, productsRes] = await Promise.all([
    supabase.rpc("admin_dashboard_stats"),
    supabase
      .from("orders")
      .select("id, order_number, status, payment_method, customer_name, phone, city, total, created_at, order_items ( quantity )")
      .order("created_at", { ascending: false })
      .limit(8),
    supabase
      .from("products")
      .select("id, name, base_price, is_active, variants:product_variants ( name, price, is_active, inventory ( track_stock, quantity ) )")
      .eq("is_active", true),
  ]);

  const s = statsRes.data as Row | null;
  const products = (productsRes.data ?? []) as Row[];

  const unpriced = products
    .filter((p) => {
      const active = (p.variants ?? []).filter((v: Row) => v.is_active);
      return active.length === 0 || active.some((v: Row) => v.price === null && p.base_price === null);
    })
    .map((p) => ({ id: p.id as string, name: p.name as string }));

  const lowStock = products.flatMap((p) =>
    (p.variants ?? [])
      .filter((v: Row) => {
        const inv = Array.isArray(v.inventory) ? v.inventory[0] : v.inventory;
        return v.is_active && inv?.track_stock && inv.quantity <= 5;
      })
      .map((v: Row) => {
        const inv = Array.isArray(v.inventory) ? v.inventory[0] : v.inventory;
        return { productId: p.id as string, productName: p.name as string, variantName: v.name as string, stock: inv.quantity as number };
      }),
  );

  return {
    stats: s
      ? {
          totalOrders: Number(s.total_orders ?? 0),
          revenue: Number(s.revenue ?? 0),
          deliveredRevenue: Number(s.delivered_revenue ?? 0),
          orders30d: Number(s.orders_30d ?? 0),
          revenue30d: Number(s.revenue_30d ?? 0),
          byStatus: (s.by_status ?? {}) as Partial<Record<OrderStatus, number>>,
        }
      : null,
    statsError: statsRes.error ? statsRes.error.message : null,
    recent: (recentRes.data ?? []).map(mapSummary),
    unpriced,
    lowStock,
  };
}

// ─── collections (themes) ───────────────────────────────────────────────────
export type AdminCollection = {
  id: string;
  imageUrl: string | null;
  parentId: string | null;
  slug: string;
  name: string;
  description: string | null;
  sortOrder: number;
  isActive: boolean;
  productCount: number;
};

/** Returns null when the collections migration hasn't been run yet. */
export async function listCollections(): Promise<AdminCollection[] | null> {
  const supabase = await db();
  const { data, error } = await supabase
    .from("collections")
    .select("id, parent_id, slug, name, description, image_url, sort_order, is_active, product_collections ( count )")
    .order("sort_order")
    .order("name");
  if (error) return null;
  return data.map((c: Row) => ({
    id: c.id,
    parentId: c.parent_id,
    slug: c.slug,
    name: c.name,
    description: c.description,
    sortOrder: c.sort_order,
    isActive: c.is_active,
    imageUrl: c.image_url,
    productCount: c.product_collections?.[0]?.count ?? 0,
  }));
}

export async function getProductCollectionIds(productId: string): Promise<string[]> {
  const supabase = await db();
  const { data, error } = await supabase.from("product_collections").select("collection_id").eq("product_id", productId);
  return error ? [] : data.map((r: Row) => r.collection_id as string);
}
