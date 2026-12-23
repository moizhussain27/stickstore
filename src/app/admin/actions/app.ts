"use server";

import { refresh } from "next/cache";
import { z } from "zod";
import { run, type ActionState } from "@/lib/admin/action";
import { assertAdmin } from "@/lib/admin/auth";
import { sendPush } from "@/lib/orders/push";
import { createAdminClient } from "@/lib/supabase/admin";

/** The browser makers' own notification services. Nothing else is accepted, so our server can't be pointed elsewhere. */
const PUSH_HOSTS = [/^fcm\.googleapis\.com$/, /\.push\.services\.mozilla\.com$/, /^web\.push\.apple\.com$/, /\.push\.apple\.com$/, /\.notify\.windows\.com$/];

const subscriptionSchema = z.object({
  endpoint: z
    .string()
    .max(1000)
    .url()
    .refine((v) => {
      const u = new URL(v);
      return u.protocol === "https:" && !u.port && PUSH_HOSTS.some((h) => h.test(u.hostname));
    }, "This browser's notification service isn't supported. Try Chrome or Safari."),
  p256dh: z.string().regex(/^[\w-]{40,200}=*$/),
  auth: z.string().regex(/^[\w-]{10,100}=*$/),
  label: z.string().trim().min(1).max(60),
});

export async function addDevice(input: z.input<typeof subscriptionSchema>): Promise<ActionState> {
  return run(async () => {
    const admin = await assertAdmin();
    const sub = subscriptionSchema.parse(input);
    const { error } = await createAdminClient()
      .from("push_subscriptions")
      .upsert({ ...sub, user_id: admin.id }, { onConflict: "endpoint" });
    if (error) throw new Error("Could not save this device. Please try again.");
    refresh();
    return { message: "Notifications are on for this device." };
  });
}

export async function removeDevice(id: string): Promise<ActionState> {
  return run(async () => {
    const admin = await assertAdmin();
    z.string().uuid().parse(id);
    const { error } = await createAdminClient().from("push_subscriptions").delete().eq("id", id).eq("user_id", admin.id);
    if (error) throw new Error("Could not remove this device. Please try again.");
    refresh();
    return { message: "Removed." };
  });
}

export async function sendTestNotification(): Promise<ActionState> {
  return run(async () => {
    const admin = await assertAdmin();
    const { sent, failed } = await sendPush(
      { title: "Stickstore test", body: "Notifications are working.", url: "/admin/orders", tag: "test" },
      admin.id,
    );
    refresh();
    if (!sent) throw new Error(failed ? "The notification could not be delivered. Turn notifications on again on the phone." : "No device has notifications on yet.");
    return { message: `Sent to ${sent} device${sent === 1 ? "" : "s"}.` };
  });
}
