"use client";

import { AnimatePresence, m } from "framer-motion";
import { ChevronDown, Menu, Search, ShoppingBag, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { useCart } from "@/components/cart/cart-context";
import { mainNav } from "@/config/site";
import { useHydrated } from "@/lib/use-hydrated";
import { cn } from "@/lib/utils";
import { CartDrawer } from "./cart-drawer";
import { BrandMark, Logo } from "./logo";

export type NavLink = { slug: string; name: string };
export type ThemeNavItem = NavLink & { children: NavLink[] };

const SHOP_BY_HREF = "/#shop-by";

/** A menu link's submenu: only categories that have products, and none at all when a single link is left. */
function submenu(item: (typeof mainNav)[number], stocked: string[]) {
  const links = "children" in item ? item.children.filter((c) => stocked.includes(c.href)) : [];
  return links.length > 1 ? links : [];
}

export function Header({ themes = [], stocked = [] }: { themes?: ThemeNavItem[]; stocked?: string[] }) {
  const pathname = usePathname();
  const { totalCount: bagCount, openDrawer } = useCart();
  // The saved bag only exists in the browser: show its count once this header has hydrated.
  const totalCount = useHydrated() ? bagCount : 0;
  const [scrolled, setScrolled] = useState(false);
  const [menuOpenPath, setMenuOpenPath] = useState<string | null>(null);
  const menuOpen = menuOpenPath === pathname;
  // Themes with their own series (Anime: Naruto, One Piece…) need room for the list; the others are single links.
  const series = themes.filter((t) => t.children.length > 0);
  const plain = themes.filter((t) => t.children.length === 0);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <>
      <header
        className={cn(
          "sticky top-0 z-50 border-b-2 transition-colors duration-300",
          scrolled || menuOpen ? "border-ink bg-paper/95 backdrop-blur-md" : "border-transparent bg-paper/0",
        )}
      >
        <div className="container-x flex h-16 items-center justify-between gap-4 md:h-[4.75rem]">
          <Logo />

          <nav aria-label="Main" className="hidden lg:block">
            <ul className="flex items-center xl:gap-1">
              {mainNav.map((item) => {
                const isShopBy = item.href === SHOP_BY_HREF && themes.length > 0;
                const links = submenu(item, stocked);
                const active = isShopBy
                  ? pathname.startsWith("/collections/")
                  : pathname === item.href || pathname.startsWith(`${item.href}/`) || links.some((l) => pathname === l.href);
                const pill = cn(
                  "inline-flex items-center gap-1 whitespace-nowrap rounded-full px-1.5 py-2 font-display text-[0.82rem] font-bold tracking-tight transition-colors hover:bg-ink hover:text-card xl:px-3.5",
                  active && "bg-ink text-card",
                );
                if (links.length > 0) {
                  return (
                    <li key={item.href} className="group/sub relative">
                      <Link href={item.href} aria-haspopup="true" className={cn(pill, "group-hover/sub:bg-ink group-hover/sub:text-card")}>
                        {item.label}
                        <ChevronDown className="size-3.5 transition-transform group-hover/sub:rotate-180" aria-hidden />
                      </Link>
                      <div className="invisible absolute left-0 top-full z-50 w-max pt-3 opacity-0 transition-[opacity,visibility] duration-150 group-focus-within/sub:visible group-focus-within/sub:opacity-100 group-hover/sub:visible group-hover/sub:opacity-100">
                        <ul className="min-w-52 rounded-2xl border-2 border-ink bg-card p-2 shadow-sticker">
                          {links.map((l) => (
                            <li key={l.href}>
                              <Link
                                href={l.href}
                                className={cn(
                                  "block rounded-xl px-4 py-3 font-display text-base font-extrabold tracking-tight transition-colors hover:bg-ink hover:text-card",
                                  pathname === l.href && "text-peel",
                                )}
                              >
                                {l.label}
                              </Link>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </li>
                  );
                }
                if (!isShopBy) {
                  return (
                    <li key={item.href}>
                      <Link href={item.href} className={pill}>
                        {item.label}
                      </Link>
                    </li>
                  );
                }
                return (
                  <li key={item.href} className="group/shopby relative">
                    <Link href={item.href} aria-haspopup="true" className={cn(pill, "group-hover/shopby:bg-ink group-hover/shopby:text-card")}>
                      {item.label}
                      <ChevronDown className="size-3.5 transition-transform group-hover/shopby:rotate-180" aria-hidden />
                    </Link>
                    {/* Hover / keyboard-focus dropdown: themes with their own series on the left, the rest in even tiles. */}
                    <div className="invisible absolute left-0 top-full z-50 w-max max-w-[92vw] pt-3 opacity-0 transition-[opacity,visibility] duration-150 group-focus-within/shopby:visible group-focus-within/shopby:opacity-100 group-hover/shopby:visible group-hover/shopby:opacity-100">
                      <div className="flex overflow-hidden rounded-2xl border-2 border-ink bg-card shadow-sticker">
                        {series.map((t) => (
                          <div key={t.slug} className="min-w-52 bg-ink p-6 text-card">
                            <Link href={`/collections/${t.slug}`} className="font-display text-xl font-black leading-none tracking-tight transition-colors hover:text-peel">
                              {t.name}
                            </Link>
                            <ul className="mt-3.5 space-y-0.5">
                              {t.children.map((c) => (
                                <li key={c.slug}>
                                  <Link href={`/collections/${c.slug}`} className="block py-1 text-sm font-medium text-card/80 transition-colors hover:text-peel">
                                    {c.name}
                                  </Link>
                                </li>
                              ))}
                            </ul>
                          </div>
                        ))}
                        {plain.length > 0 && (
                          <ul className="grid auto-rows-fr grid-cols-3 gap-2 p-4">
                            {plain.map((t) => (
                              <li key={t.slug}>
                                <Link
                                  href={`/collections/${t.slug}`}
                                  className="flex h-full min-h-14 min-w-36 items-center rounded-xl border border-line bg-paper px-4 font-display text-base font-extrabold tracking-tight transition-colors hover:border-ink hover:bg-ink hover:text-card"
                                >
                                  {t.name}
                                </Link>
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="flex items-center gap-2">
            <Link
              href="/shop?focus=search"
              aria-label="Search products"
              className="grid size-10 place-items-center rounded-full border-2 border-ink bg-card transition-colors hover:bg-ink hover:text-card md:size-11"
            >
              <Search className="size-[1.05rem]" strokeWidth={2.4} />
            </Link>

            <button
              type="button"
              onClick={openDrawer}
              className="relative inline-flex h-10 items-center gap-2 rounded-full border-2 border-ink bg-card px-3.5 font-display text-sm font-bold shadow-sticker-sm transition-transform hover:-translate-y-0.5 active:translate-y-0 md:h-11 md:px-4"
              aria-label={`Open bag${totalCount > 0 ? ` (${totalCount} items)` : ""}`}
            >
              <ShoppingBag className="size-[1.1rem]" strokeWidth={2.4} />
              <span className="hidden sm:inline">Bag</span>
              {totalCount > 0 && (
                <span className="grid min-w-5 place-items-center rounded-full bg-peel px-1.5 py-0.5 font-mono text-[0.65rem] font-bold leading-none text-card">
                  {totalCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setMenuOpenPath((p) => (p === pathname ? null : pathname))}
              className="grid size-10 place-items-center rounded-full border-2 border-ink bg-peel text-card transition-transform active:scale-95 lg:hidden md:size-11"
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
              aria-label={menuOpen ? "Close menu" : "Open menu"}
            >
              {menuOpen ? <X className="size-5" /> : <Menu className="size-5" />}
            </button>
          </div>
        </div>

        <AnimatePresence>
          {menuOpen && (
            <m.nav
              id="mobile-menu"
              aria-label="Mobile"
              className="absolute inset-x-0 top-full h-[calc(100dvh-4rem)] overflow-y-auto border-t-2 border-ink bg-ink text-card lg:hidden"
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.22 }}
            >
              {/* The offer bar can push this menu down, past the screen's edge: the space below keeps the last links in reach. */}
              <div className="container-x flex flex-col justify-between pb-20 pt-8">
                <div className="mb-6 pb-5 border-b border-card/15">
                  <BrandMark variant="wordmark" tone="dark" alt="STICKSTORE" className="h-5 w-auto opacity-90" />
                </div>
                <ul className="flex flex-col">
                  {mainNav.map((item, i) => (
                    <m.li
                      key={item.href}
                      initial={{ opacity: 0, x: -16 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.035 * i + 0.04, ease: [0.22, 1, 0.36, 1] }}
                    >
                      <Link
                        href={item.href}
                        onClick={() => setMenuOpenPath(null)}
                        className="flex items-baseline justify-between border-b border-card/15 py-3 font-display text-2xl font-extrabold tracking-tight transition-colors hover:text-peel sm:text-3xl"
                      >
                        {item.label}
                        <span className="label text-card/45">0{i + 1}</span>
                      </Link>
                      {submenu(item, stocked).length > 0 && (
                        <ul className="flex flex-wrap gap-2 border-b border-card/15 py-3">
                          {submenu(item, stocked).map((l) => (
                            <li key={l.href}>
                              <Link
                                href={l.href}
                                onClick={() => setMenuOpenPath(null)}
                                className="inline-flex rounded-full border border-card/25 px-3.5 py-2 text-sm font-semibold text-card/85 hover:border-peel hover:bg-peel hover:text-card"
                              >
                                {l.label}
                              </Link>
                            </li>
                          ))}
                        </ul>
                      )}
                    </m.li>
                  ))}
                  <li>
                    <Link
                      href="/contact"
                      onClick={() => setMenuOpenPath(null)}
                      className="flex items-baseline justify-between py-3 font-display text-2xl font-extrabold tracking-tight text-peel sm:text-3xl"
                    >
                      Contact
                      <span className="label text-card/45">0{mainNav.length + 1}</span>
                    </Link>
                  </li>
                </ul>

                {themes.length > 0 && (
                  <div className="mt-8 border-t border-card/15 pt-6">
                    <p className="label mb-4 text-card/45">Shop by theme</p>
                    {series.map((t) => (
                      <div key={t.slug} className="mb-5">
                        <Link
                          href={`/collections/${t.slug}`}
                          onClick={() => setMenuOpenPath(null)}
                          className="font-display text-xl font-extrabold tracking-tight hover:text-peel"
                        >
                          {t.name}
                        </Link>
                        <ul className="mt-2.5 flex flex-wrap gap-2">
                          {t.children.map((c) => (
                            <li key={c.slug}>
                              <Link
                                href={`/collections/${c.slug}`}
                                onClick={() => setMenuOpenPath(null)}
                                className="inline-flex rounded-full border border-card/25 px-3.5 py-2 text-sm font-semibold text-card/85 hover:border-peel hover:bg-peel hover:text-card"
                              >
                                {c.name}
                              </Link>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                    <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                      {plain.map((t, i) => (
                        <li key={t.slug} className={cn(i === plain.length - 1 && plain.length % 2 === 1 && "max-sm:col-span-2")}>
                          <Link
                            href={`/collections/${t.slug}`}
                            onClick={() => setMenuOpenPath(null)}
                            className="flex h-13 items-center rounded-xl border border-card/20 px-4 font-display text-lg font-extrabold tracking-tight transition-colors hover:border-peel hover:bg-peel"
                          >
                            {t.name}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </m.nav>
          )}
        </AnimatePresence>
      </header>

      <CartDrawer />
    </>
  );
}
