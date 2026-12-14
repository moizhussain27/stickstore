import "server-only";

import { createHmac, timingSafeEqual } from "node:crypto";

function getSecret(): string {
  const secret = process.env.ORDER_TOKEN_SECRET || process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!secret) {
    throw new Error("Order confirmation signing secret is not configured.");
  }
  return secret;
}

/**
 * Generates an HMAC-SHA256 confirmation token bound to an orderNumber so
 * customers can view their own order receipt without exposing other orders' PII.
 */
export function signOrderToken(orderNumber: string): string {
  return createHmac("sha256", getSecret())
    .update(`stickstore:order-receipt:${orderNumber}`)
    .digest("base64url");
}

export function verifyOrderToken(orderNumber: string, token: string | null | undefined): boolean {
  if (!token) return false;
  try {
    const expected = Buffer.from(signOrderToken(orderNumber), "utf8");
    const provided = Buffer.from(token, "utf8");
    if (expected.length !== provided.length) return false;
    return timingSafeEqual(expected, provided);
  } catch {
    return false;
  }
}
