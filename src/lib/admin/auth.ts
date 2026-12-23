import "server-only";

import { redirect } from "next/navigation";
import { cache } from "react";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";

export type AdminUser = { id: string; email: string | null };

type AdminSession =
  | { state: "signed-out" }
  /** Right password, but the authenticator code hasn't been given yet. */
  | { state: "needs-code"; user: AdminUser }
  | { state: "admin"; user: AdminUser };

/**
 * Data-access-layer gate for everything under /admin.
 * Verifies the Supabase session server-side, requires the 6-digit code (aal2), then asks the
 * database (is_admin(), which also checks the login hasn't been signed out elsewhere).
 * Deduplicated per request with React cache(). The proxy is only a first gate; every admin
 * page AND server action calls this again, and RLS (is_admin()) protects the data a third time.
 */
export const getAdminSession = cache(async (): Promise<AdminSession> => {
  if (!isSupabaseConfigured) return { state: "signed-out" };
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getClaims();
  const userId = data?.claims?.sub;
  if (error || !userId) return { state: "signed-out" };
  const user = { id: userId, email: (data.claims.email as string | undefined) ?? null };

  if (data.claims.aal !== "aal2") {
    const { data: row } = await supabase.from("admins").select("user_id").eq("user_id", userId).maybeSingle();
    return row ? { state: "needs-code", user } : { state: "signed-out" };
  }
  const { data: ok } = await supabase.rpc("is_admin");
  return ok === true ? { state: "admin", user } : { state: "signed-out" };
});

export async function getAdmin(): Promise<AdminUser | null> {
  const s = await getAdminSession();
  return s.state === "admin" ? s.user : null;
}

/** For pages: redirects to the login (or code) page unless the visitor is a signed-in admin. */
export async function requireAdmin(): Promise<AdminUser> {
  const s = await getAdminSession();
  if (s.state === "admin") return s.user;
  redirect(s.state === "needs-code" ? "/admin/verify" : "/admin/login");
}

/** For server actions: throws instead of redirecting, so forms can show the error. */
export async function assertAdmin(): Promise<AdminUser> {
  const admin = await getAdmin();
  if (!admin) throw new Error("Your session has expired or this account is not an admin. Please sign in again.");
  return admin;
}
