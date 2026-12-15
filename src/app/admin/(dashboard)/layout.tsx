import { LogOut } from "lucide-react";
import { Suspense } from "react";
import { signOut } from "@/app/admin/actions/auth";
import { AdminNav } from "@/components/admin/admin-nav";
import { Notice } from "@/components/admin/ui";
import { getAdmin, requireAdmin } from "@/lib/admin/auth";
import { isSupabaseConfigured } from "@/lib/supabase/env";

/**
 * Admin shell. The navigation is static (prerendered); everything that reads the session
 * streams in behind Suspense, as Cache Components requires. AdminGate re-checks the admin
 * role server-side before any page content renders.
 */
export default function AdminDashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="lg:grid lg:min-h-dvh lg:grid-cols-[16rem_minmax(0,1fr)]">
      <AdminNav
        account={
          <Suspense fallback={null}>
            <AdminAccount />
          </Suspense>
        }
      />
      <main className="min-w-0 px-4 pb-20 pt-6 md:px-8 md:pt-10 xl:px-12">
        <div className="mx-auto max-w-6xl">
          <Suspense fallback={<AdminLoading />}>
            <AdminGate>{children}</AdminGate>
          </Suspense>
        </div>
      </main>
    </div>
  );
}

async function AdminGate({ children }: { children: React.ReactNode }) {
  if (!isSupabaseConfigured) {
    return (
      <Notice tone="warn">
        Supabase isn&apos;t connected yet. Add <code>NEXT_PUBLIC_SUPABASE_URL</code>,{" "}
        <code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code> and <code>SUPABASE_SERVICE_ROLE_KEY</code> to <code>.env.local</code>, then
        restart the server.
      </Notice>
    );
  }
  await requireAdmin();
  return <>{children}</>;
}

async function AdminAccount() {
  const admin = await getAdmin();
  if (!admin) return null;
  return (
    <div>
      <p className="label text-card/45">Signed in</p>
      <p className="mt-1 truncate text-sm text-card/85" title={admin.email ?? undefined}>
        {admin.email ?? "Admin"}
      </p>
      <form action={signOut} className="mt-3">
        <button type="submit" className="inline-flex items-center gap-2 text-sm font-semibold text-card/70 hover:text-peel">
          <LogOut className="size-4" aria-hidden /> Sign out
        </button>
      </form>
    </div>
  );
}

function AdminLoading() {
  return (
    <div className="animate-pulse space-y-4" aria-label="Loading">
      <div className="h-10 w-64 rounded-xl bg-paper-deep" />
      <div className="grid gap-4 md:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="h-28 rounded-2xl bg-paper-deep" />
        ))}
      </div>
      <div className="h-72 rounded-2xl bg-paper-deep" />
    </div>
  );
}
