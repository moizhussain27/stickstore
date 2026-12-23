import "server-only";

import { z } from "zod";

/** Result every admin form action returns (consumed by useActionState). */
export type ActionState = { ok?: boolean; message?: string; error?: string; at?: number };

type PgError = { code?: string; message?: string; details?: string } | null | undefined;

/** Turns database errors into messages a shop owner can act on. */
export function friendlyDbError(err: PgError, fallback = "Something went wrong. Please try again.") {
  if (!err) return fallback;
  const msg = err.message ?? "";
  if (err.code === "23505") {
    if (/slug/i.test(msg + (err.details ?? ""))) return "That URL name (slug) is already used. Choose another.";
    if (/sku/i.test(msg + (err.details ?? ""))) return "That SKU is already used by another variant.";
    return "That value is already used — it must be unique.";
  }
  if (err.code === "23503") return "This item is still in use (for example, a category that has products), so it can't be removed.";
  if (err.code === "23514") return "One of the values isn't allowed (check prices are 0 or more and slugs use a-z, 0-9 and dashes).";
  if (err.code === "42501" || /NOT_ADMIN|row-level security/i.test(msg)) return "Permission denied — this account is not an admin.";
  if (err.code === "PGRST202" || /could not find the function/i.test(msg))
    return "The database is missing the Phase 5 update. Run supabase/migrations/20261216000000_admin.sql in the Supabase SQL Editor.";
  if (/ORDER_NOT_FOUND/.test(msg)) return "That order no longer exists.";
  if (/OUT_OF_STOCK/.test(msg)) return "Not enough stock to re-open this order. Increase the stock first.";
  return msg || fallback;
}

/** Runs an action body, converting thrown errors and Zod issues into an ActionState. */
export async function run(body: () => Promise<ActionState | void>): Promise<ActionState> {
  try {
    return { ok: true, ...(await body()), at: Date.now() };
  } catch (e) {
    // Let Next.js redirects / not-found bubble up.
    if (e && typeof e === "object" && "digest" in e && typeof (e as { digest: unknown }).digest === "string") {
      const d = (e as { digest: string }).digest;
      if (d.startsWith("NEXT_REDIRECT") || d.startsWith("NEXT_HTTP_ERROR")) throw e;
    }
    if (e instanceof z.ZodError) return { ok: false, error: e.issues[0]?.message ?? "Please check the form.", at: Date.now() };
    return { ok: false, error: e instanceof Error ? e.message : "Something went wrong.", at: Date.now() };
  }
}

/** Throws a readable error if a Supabase call failed. */
export function check<T extends { error: PgError }>(res: T, fallback?: string): T {
  if (res.error) throw new Error(friendlyDbError(res.error, fallback));
  return res;
}

// ─── form parsing helpers ──────────────────────────────────────────────────
export const str = (fd: FormData, k: string) => String(fd.get(k) ?? "").trim();
export const optStr = (fd: FormData, k: string) => str(fd, k) || null;
export const bool = (fd: FormData, k: string) => fd.get(k) === "on" || fd.get(k) === "true";
export const int = (fd: FormData, k: string, d = 0) => {
  const n = Number.parseInt(str(fd, k), 10);
  return Number.isFinite(n) ? n : d;
};
/** Blank → null; otherwise a non-negative number with at most 2 decimals. */
export function money(fd: FormData, k: string, label: string): number | null {
  const raw = str(fd, k).replace(/,/g, "");
  if (!raw) return null;
  const n = Number(raw);
  if (!Number.isFinite(n) || n < 0) throw new Error(`${label} must be a number of 0 or more.`);
  return Math.round(n * 100) / 100;
}

export const slugify = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");

export const slugSchema = z
  .string()
  .min(1, "URL name (slug) is required.")
  .max(80)
  .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "URL name may only use lowercase letters, numbers and single dashes.");
