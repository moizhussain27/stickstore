import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { signOut } from "@/app/admin/actions/auth";
import { TwoStepForm } from "@/components/admin/two-step-form";
import { getAdminSession } from "@/lib/admin/auth";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "2-step login" };

export default function AdminVerifyPage() {
  return (
    <main className="grid min-h-dvh place-items-center px-4 py-12">
      <div className="w-full max-w-sm">
        <div className="rounded-2xl border-2 border-ink bg-card p-6 shadow-sticker">
          <p className="label text-peel">Admin</p>
          <h1 className="mt-1 text-2xl font-black tracking-[-0.03em]">2-step login</h1>
          <Suspense fallback={<p className="mt-4 text-sm text-ink-soft">Loading…</p>}>
            <Step />
          </Suspense>
        </div>
        <form action={signOut} className="mt-6 text-center">
          <button type="submit" className="text-xs text-ink-mute underline underline-offset-4 hover:text-ink">
            Use a different account
          </button>
        </form>
      </div>
    </main>
  );
}

async function Step() {
  const session = await getAdminSession();
  if (session.state === "admin") redirect("/admin");
  if (session.state === "signed-out") redirect("/admin/login");
  const supabase = await createClient();
  const { data, error } = await supabase.auth.mfa.listFactors();
  if (error) return <p className="mt-4 text-sm text-peel-deep">Could not load this step. Please reload the page.</p>;
  return <TwoStepForm isSetUp={data.totp.length > 0} />;
}
