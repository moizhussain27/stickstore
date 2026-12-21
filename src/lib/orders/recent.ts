import "server-only";

import { cacheLife, cacheTag } from "next/cache";
import { createAdminClient } from "@/lib/supabase/admin";
import { isSupabaseConfigured } from "@/lib/supabase/env";

export const RECENT_ORDERS_TAG = "recent-orders";

export type RecentOrder = { firstName: string; city: string; product: string; productSlug: string | null; at: string };

const titleCase = (s: string) => s.toLowerCase().replace(/(^|[\s-])\p{L}/gu, (m) => m.toUpperCase());

/**
 * REAL recent orders for the storefront "just ordered" toasts — never invented.
 * Exposes only a first name, city, the first product and the time (customers are told
 * at checkout). Cancelled orders and anything older than 14 days are excluded.
 */
export async function getRecentOrders(): Promise<RecentOrder[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag(RECENT_ORDERS_TAG);
  if (!isSupabaseConfigured || !process.env.SUPABASE_SERVICE_ROLE_KEY) return [];

  const since = new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString();
  const { data, error } = await createAdminClient()
    .from("orders")
    .select("customer_name, city, created_at, order_items ( product_name, product:products ( slug, is_active ) )")
    .neq("status", "cancelled")
    .gte("created_at", since)
    .order("created_at", { ascending: false })
    .limit(15);
  if (error || !data) return [];

  return data
    .map((o) => {
      const item = (o.order_items as unknown as { product_name: string; product: { slug: string; is_active: boolean } | null }[])?.[0];
      const first = String(o.customer_name ?? "").trim().split(/\s+/)[0]?.slice(0, 16) ?? "";
      return {
        firstName: titleCase(first),
        city: titleCase(String(o.city ?? "").trim().slice(0, 30)),
        product: item?.product_name ?? "",
        productSlug: item?.product?.is_active ? item.product.slug : null,
        at: o.created_at as string,
      };
    })
    .filter((o) => o.firstName && o.city && o.product);
}
