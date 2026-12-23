"use client";

import { BadgePercent, ExternalLink, FolderTree, LayoutDashboard, Package, Receipt, Settings, Smartphone, Tags } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const nav = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/orders", label: "Orders", icon: Receipt },
  { href: "/admin/products", label: "Products", icon: Package },
  { href: "/admin/categories", label: "Categories", icon: FolderTree },
  { href: "/admin/collections", label: "Themes", icon: Tags },
  { href: "/admin/promotions", label: "Offers", icon: BadgePercent },
  { href: "/admin/settings", label: "Settings", icon: Settings },
  { href: "/admin/app", label: "Phone app", icon: Smartphone },
];

/** Static list (prerendered shell / Suspense fallback). */
export function NavList({ pathname }: { pathname: string | null }) {
  const isActive = (href: string) => pathname !== null && (href === "/admin" ? pathname === "/admin" : pathname.startsWith(href));
  return (
    <ul className="flex gap-1 px-3 pb-3 lg:flex-col lg:px-3 lg:pb-0">
      {nav.map(({ href, label, icon: Icon }) => (
        <li key={href} className="shrink-0">
          <Link
            href={href}
            aria-current={isActive(href) ? "page" : undefined}
            className={cn(
              "flex items-center gap-2.5 rounded-full px-3.5 py-2 font-display text-sm font-bold tracking-tight transition-colors lg:rounded-xl lg:px-4 lg:py-2.5",
              isActive(href) ? "bg-peel text-card" : "text-card/75 hover:bg-card/10 hover:text-card",
            )}
          >
            <Icon className="size-4" aria-hidden />
            {label}
          </Link>
        </li>
      ))}
      <li className="shrink-0 lg:mt-4 lg:border-t lg:border-card/15 lg:pt-4">
        <Link
          href="/"
          target="_blank"
          className="flex items-center gap-2.5 rounded-full px-3.5 py-2 font-display text-sm font-bold tracking-tight text-card/60 hover:text-card lg:px-4"
        >
          <ExternalLink className="size-4" aria-hidden />
          View store
        </Link>
      </li>
    </ul>
  );
}

/** Same list with the current page highlighted (reads the URL, so it streams in). */
export function ActiveNavList() {
  return <NavList pathname={usePathname()} />;
}
