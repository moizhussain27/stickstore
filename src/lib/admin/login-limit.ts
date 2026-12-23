import "server-only";

import { createHmac } from "node:crypto";
import { headers } from "next/headers";
import { createAdminClient } from "@/lib/supabase/admin";

const WINDOW_MINUTES = 15;
/** Wrong tries allowed from one connection, and from everyone together (for guessing spread over many). */
const MAX_PER_IP = 5;
const MAX_TOTAL = 60;

export const LOCKED_MESSAGE = `Too many wrong tries. Please wait ${WINDOW_MINUTES} minutes and try again.`;

async function ipHash() {
  const h = await headers();
  const ip = h.get("x-real-ip")?.trim() || h.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  const secret = process.env.ORDER_TOKEN_SECRET || process.env.SUPABASE_SERVICE_ROLE_KEY || "";
  return createHmac("sha256", secret).update(`stickstore:login-ip:${ip}`).digest("base64url");
}

const windowStart = () => new Date(Date.now() - WINDOW_MINUTES * 60_000).toISOString();

/** Fails open if the table can't be read: the password and the code still protect the panel. */
export async function loginLocked(): Promise<boolean> {
  try {
    const { data, error } = await createAdminClient()
      .from("login_attempts")
      .select("ip_hash")
      .gte("created_at", windowStart())
      .limit(MAX_TOTAL);
    if (error || !data) return false;
    const mine = await ipHash();
    return data.length >= MAX_TOTAL || data.filter((r) => r.ip_hash === mine).length >= MAX_PER_IP;
  } catch {
    return false;
  }
}

export async function recordWrongTry() {
  try {
    const db = createAdminClient();
    await db.from("login_attempts").insert({ ip_hash: await ipHash() });
    await db.from("login_attempts").delete().lt("created_at", new Date(Date.now() - 24 * 60 * 60_000).toISOString());
  } catch {
    // Counting is best effort.
  }
}

export async function clearWrongTries() {
  try {
    await createAdminClient().from("login_attempts").delete().eq("ip_hash", await ipHash());
  } catch {
    // Old tries expire by themselves.
  }
}
