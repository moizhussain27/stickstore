import Link from "next/link";
import { Suspense, type ReactNode } from "react";
import { BrandMark } from "@/components/layout/logo";
import { ActiveNavList, NavList } from "./nav-links";

/** Sidebar on large screens, sticky top bar with a swipeable tab row on phones. */
export function AdminNav({ account }: { account: ReactNode }) {
  return (
    <aside className="sticky top-0 z-40 border-b-2 border-ink bg-ink text-card lg:h-dvh lg:border-b-0 lg:border-r-2">
      <div className="flex h-full flex-col">
        <div className="flex items-center justify-between gap-3 px-4 py-3 lg:px-6 lg:py-6">
          <Link href="/admin" aria-label="STICKSTORE admin home" className="flex items-center gap-3">
            <BrandMark variant="horizontal" tone="dark" alt="STICKSTORE" className="h-7 w-auto lg:h-8" sizes="160px" />
          </Link>
          <span className="label rounded-full bg-peel px-2 py-1 text-[0.6rem] text-card">Admin</span>
        </div>

        <nav aria-label="Admin" className="no-scrollbar overflow-x-auto lg:flex-1 lg:overflow-visible">
          <Suspense fallback={<NavList pathname={null} />}>
            <ActiveNavList />
          </Suspense>
        </nav>

        <div className="hidden border-t border-card/15 px-6 py-5 lg:block">{account}</div>
      </div>
    </aside>
  );
}
