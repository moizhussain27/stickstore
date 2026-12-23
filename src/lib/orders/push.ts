import "server-only";

import { generateVAPIDKeys, sendNotification, WebPushError } from "web-push";
import { createAdminClient } from "@/lib/supabase/admin";

type Message = { title: string; body: string; url: string; tag?: string };

/** The key pair that signs our notifications: made once, then kept in the database (server only). */
async function keys() {
  const db = createAdminClient();
  const read = () => db.from("push_keys").select("public_key, private_key").eq("id", 1).maybeSingle();
  const first = await read();
  if (first.error) throw new Error(first.error.message);
  if (first.data) return first.data;
  const made = generateVAPIDKeys();
  await db
    .from("push_keys")
    .upsert({ id: 1, public_key: made.publicKey, private_key: made.privateKey }, { onConflict: "id", ignoreDuplicates: true });
  const saved = await read();
  if (!saved.data) throw new Error("Notification keys could not be saved.");
  return saved.data;
}

export async function getPushPublicKey(): Promise<string | null> {
  try {
    return (await keys()).public_key;
  } catch {
    return null;
  }
}

/** Sends to every registered device (or one admin's). Devices that removed the app are forgotten. */
export async function sendPush(message: Message, userId?: string): Promise<{ sent: number; failed: number }> {
  const db = createAdminClient();
  let query = db.from("push_subscriptions").select("id, endpoint, p256dh, auth");
  if (userId) query = query.eq("user_id", userId);
  const { data, error } = await query;
  if (error) throw new Error(error.message);
  if (!data.length) return { sent: 0, failed: 0 };

  const k = await keys();
  const results = await Promise.all(
    data.map(async (s) => {
      try {
        await sendNotification({ endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } }, JSON.stringify(message), {
          vapidDetails: { subject: "https://stickstore.pk", publicKey: k.public_key, privateKey: k.private_key },
          TTL: 24 * 60 * 60,
          urgency: "high",
          timeout: 10_000,
        });
        return true;
      } catch (err) {
        const status = err instanceof WebPushError ? err.statusCode : 0;
        if (status === 404 || status === 410) await db.from("push_subscriptions").delete().eq("id", s.id);
        else console.error("[push] failed:", status || (err instanceof Error ? err.message : err));
        return false;
      }
    }),
  );
  const sent = results.filter(Boolean).length;
  return { sent, failed: results.length - sent };
}
