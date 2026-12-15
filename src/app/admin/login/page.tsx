import type { Metadata } from "next";
import Link from "next/link";
import { LoginForm } from "@/components/admin/login-form";
import { Notice } from "@/components/admin/ui";
import { BrandMark } from "@/components/layout/logo";
import { isSupabaseConfigured } from "@/lib/supabase/env";

export const metadata: Metadata = { title: "Sign in" };

export default function AdminLoginPage() {
  return (
    <main className="grid min-h-dvh place-items-center px-4 py-12">
      <div className="w-full max-w-sm">
        <Link href="/" aria-label="STICKSTORE — Home" className="mx-auto block w-fit">
          <BrandMark variant="stacked" tone="light" alt="STICKSTORE" className="h-24 w-auto" priority sizes="200px" />
        </Link>
        <div className="mt-8 rounded-2xl border-2 border-ink bg-card p-6 shadow-sticker">
          <p className="label text-peel">Admin</p>
          <h1 className="mt-1 text-2xl font-black tracking-[-0.03em]">Sign in to your store</h1>
          {!isSupabaseConfigured && (
            <div className="mt-4">
              <Notice tone="warn">
                Supabase isn&apos;t connected. Add your project URL and keys to <code>.env.local</code>, then restart the
                server.
              </Notice>
            </div>
          )}
          <LoginForm />
        </div>
        <p className="mt-6 text-center text-xs text-ink-mute">
          <Link href="/" className="underline underline-offset-4 hover:text-ink">
            ← Back to the store
          </Link>
        </p>
      </div>
    </main>
  );
}
