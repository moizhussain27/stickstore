import "server-only";

import { redirect } from "next/navigation";
import { cache } from "react";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";

export type AdminUser = { id: string; email: string | null };

/**
 * Data-access-layer gate for everything under /admin.
 * Verifies the Supabase session server-side, then checks membership in public.admins
 * (RLS lets a user read only their own row). Deduplicated per request with React cache().
 * The proxy is only a first gate; every admin page AND server action calls this again,
 * and RLS (is_admin()) protects the data a third time.
 */
export const getAdmin = cache(async (): Promise<AdminUser | null> => {
  if (!isSupabaseConfigured) return null;
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getClaims();
  const userId = data?.claims?.sub;
  if (error || !userId) return null;

  const { data: row } = await supabase.from("admins").select("user_id").eq("user_id", userId).maybeSingle();
  if (!row) return null;
  return { id: userId, email: (data.claims.email as string | undefined) ?? null };
});

/** For pages: redirects to the login page unless the visitor is a signed-in admin. */
export async function requireAdmin(): Promise<AdminUser> {
  const admin = await getAdmin();
  if (!admin) redirect("/admin/login");
  return admin;
}

/** For server actions: throws instead of redirecting, so forms can show the error. */
export async function assertAdmin(): Promise<AdminUser> {
  const admin = await getAdmin();
  if (!admin) throw new Error("Your session has expired or this account is not an admin. Please sign in again.");
  return admin;
}
