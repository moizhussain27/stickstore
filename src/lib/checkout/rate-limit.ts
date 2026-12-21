import "server-only";

import { createHmac } from "node:crypto";
import { createAdminClient } from "@/lib/supabase/admin";

/**
 * Slows down scripted fake orders: a connection (IP address) may place only a few
 * orders in a short time. A fake phone number doesn't get around it, and a real
 * customer never reaches these numbers.
 */
const LIMITS = [
  { minutes: 10, max: 3 },
  { minutes: 24 * 60, max: 10 },
];
const KEEP_DAYS = 2;

/** The visitor's IP. Vercel sets these headers itself and drops any the visitor sends. */
export function clientIp(request: Request): string | null {
  const real = request.headers.get("x-real-ip")?.trim();
  if (real) return real;
  return request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || null;
}

/** IPs are stored only as a keyed hash, never as the address itself. */
function hashIp(ip: string) {
  const secret = process.env.ORDER_TOKEN_SECRET || process.env.SUPABASE_SERVICE_ROLE_KEY || "";
  return createHmac("sha256", secret).update(`stickstore:order-ip:${ip}`).digest("base64url");
}

/**
 * True when this connection has placed too many orders recently.
 * Fails open: if the table is missing or the database is slow, a real customer is never blocked.
 */
export async function tooManyOrders(ip: string | null): Promise<boolean> {
  if (!ip) return false;
  try {
    const longest = Math.max(...LIMITS.map((l) => l.minutes));
    const since = new Date(Date.now() - longest * 60_000).toISOString();
    const { data, error } = await createAdminClient()
      .from("order_attempts")
      .select("created_at")
      .eq("ip_hash", hashIp(ip))
      .gte("created_at", since)
      .limit(100);
    if (error || !data) return false;
    const now = Date.now();
    return LIMITS.some(
      (l) => data.filter((r) => now - Date.parse(r.created_at as string) < l.minutes * 60_000).length >= l.max,
    );
  } catch {
    return false;
  }
}

/** Notes a placed order for this connection, and clears out old notes. */
export async function recordOrder(ip: string | null): Promise<void> {
  if (!ip) return;
  try {
    const admin = createAdminClient();
    await admin.from("order_attempts").insert({ ip_hash: hashIp(ip) });
    await admin
      .from("order_attempts")
      .delete()
      .lt("created_at", new Date(Date.now() - KEEP_DAYS * 24 * 60 * 60_000).toISOString());
  } catch {
    // Never fail an order that was already placed.
  }
}
