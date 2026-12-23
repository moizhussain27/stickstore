"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import type { FormState } from "@/components/admin/form";
import { assertAdmin, getAdminSession } from "@/lib/admin/auth";
import { clearWrongTries, LOCKED_MESSAGE, loginLocked, recordWrongTry } from "@/lib/admin/login-limit";
import { createAdminClient } from "@/lib/supabase/admin";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";

const credentials = z.object({
  email: z.string().trim().email("Enter a valid email address."),
  password: z.string().min(1, "Enter your password."),
});

/** Step 1: email and password. Step 2 (the 6-digit code) follows on /admin/verify. */
export async function signIn(_prev: FormState, formData: FormData): Promise<FormState> {
  if (!isSupabaseConfigured) {
    return { error: "Supabase isn't connected yet. Add your keys to .env.local and restart the server." };
  }
  const parsed = credentials.safeParse({ email: formData.get("email"), password: formData.get("password") });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message };
  if (await loginLocked()) return { error: LOCKED_MESSAGE };

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithPassword(parsed.data);
  if (error || !data.user) {
    // Only a refused password counts as a wrong try, not a network problem.
    if (error?.status === 400) await recordWrongTry();
    return { error: error && error.status !== 400 ? "Could not reach the login service. Please try again." : "Email or password is incorrect." };
  }

  const { data: admin } = await supabase.from("admins").select("user_id").eq("user_id", data.user.id).maybeSingle();
  if (!admin) {
    await supabase.auth.signOut({ scope: "local" });
    return { error: "This account is not an admin. Ask the store owner to add it to the admins list." };
  }

  redirect("/admin/verify");
}

export type SetupState = { error?: string; factorId?: string; qr?: string; secret?: string; uri?: string };

/** First time only: makes the secret for the authenticator app. */
export async function startTwoStepSetup(): Promise<SetupState> {
  if ((await getAdminSession()).state !== "needs-code") return { error: "Please sign in again." };
  const supabase = await createClient();
  const { data: factors, error: listError } = await supabase.auth.mfa.listFactors();
  if (listError) return { error: "Could not start the setup. Please try again." };
  if (factors.totp.length) return { error: "2-step login is already set up. Reload this page and enter your code." };
  // Leftovers from a setup that was never finished.
  for (const f of factors.all.filter((f) => f.status !== "verified")) await supabase.auth.mfa.unenroll({ factorId: f.id });

  const { data, error } = await supabase.auth.mfa.enroll({ factorType: "totp", issuer: "Stickstore Admin", friendlyName: "Authenticator app" });
  if (error || !data) return { error: "Could not start the setup. Please try again." };
  return { factorId: data.id, qr: data.totp.qr_code, secret: data.totp.secret, uri: data.totp.uri };
}

export async function verifyCode(setupFactorId: string | null, _prev: FormState, formData: FormData): Promise<FormState> {
  const code = String(formData.get("code") ?? "").replace(/\D/g, "");
  if (code.length !== 6) return { error: "Enter the 6-digit code from your authenticator app." };
  if ((await getAdminSession()).state !== "needs-code") redirect("/admin/login");
  if (await loginLocked()) return { error: LOCKED_MESSAGE };

  const supabase = await createClient();
  const { data: factors } = await supabase.auth.mfa.listFactors();
  // Once an app is set up only that one counts; an id from the page is used for the first setup alone.
  const factorId = factors?.totp[0]?.id ?? factors?.all.find((f) => f.id === setupFactorId)?.id;
  if (!factorId) return { error: "Please reload this page and try again." };

  const { error } = await supabase.auth.mfa.challengeAndVerify({ factorId, code });
  if (error) {
    await recordWrongTry();
    return { error: "That code didn't work. Wait for a new one in the app and try again." };
  }
  await clearWrongTries();
  redirect("/admin");
}

export async function signOut() {
  if (isSupabaseConfigured) {
    const supabase = await createClient();
    await supabase.auth.signOut({ scope: "local" });
  }
  redirect("/admin/login");
}

/** For a lost phone: ends every login and stops every device's notifications. */
export async function signOutEverywhere(): Promise<FormState> {
  let done = false;
  try {
    const admin = await assertAdmin();
    const removed = await createAdminClient().from("push_subscriptions").delete().eq("user_id", admin.id);
    const supabase = await createClient();
    const out = await supabase.auth.signOut({ scope: "global" });
    done = !removed.error && !out.error;
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Something went wrong. Please try again." };
  }
  if (!done) return { error: "Could not sign out every device. Please try again." };
  redirect("/admin/login");
}
