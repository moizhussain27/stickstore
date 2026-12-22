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

export function Header({ products = [], themes = [] }: { products?: NavLink[]; themes?: ThemeNavItem[] }) {
  const pathname = usePathname();
  const { totalCount: bagCount, openDrawer } = useCart();
  // The saved bag only exists in the browser: show its count once this header has hydrated.
  const totalCount = useHydrated() ? bagCount : 0;
  const [scrolled, setScrolled] = useState(false);
  const [menuOpenPath, setMenuOpenPath] = useState<string | null>(null);
  const menuOpen = menuOpenPath === pathname;
  // The phone menu already lists some categories as main links.
  const moreProducts = products.filter((p) => !mainNav.some((n) => n.href === `/category/${p.slug}`));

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
            <ul className="flex items-center gap-1">
              {mainNav.map((item) => {
                const isShopBy = item.href === SHOP_BY_HREF && (products.length > 0 || themes.length > 0);
                const active = isShopBy
                  ? (pathname.startsWith("/category/") && !mainNav.some((n) => n.href === pathname)) || pathname.startsWith("/collections/")
                  : pathname === item.href || pathname.startsWith(`${item.href}/`);
                const pill = cn(
                  "inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-2 font-display text-[0.82rem] font-bold tracking-tight transition-colors hover:bg-ink hover:text-card xl:px-3.5",
                  active && "bg-ink text-card",
                );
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
                    {/* Hover / keyboard-focus dropdown: product types on the left, themes on the right. */}
                    <div className="invisible absolute left-1/2 top-full z-50 w-max max-w-[min(52rem,92vw)] -translate-x-1/2 pt-3 opacity-0 transition-[opacity,visibility] duration-150 group-focus-within/shopby:visible group-focus-within/shopby:opacity-100 group-hover/shopby:visible group-hover/shopby:opacity-100">
                      <div className="flex overflow-hidden rounded-2xl border-2 border-ink bg-card shadow-sticker">
                        {products.length > 0 && (
                          <div className="min-w-56 border-r-2 border-ink bg-ink p-5 text-card">
                            <p className="label mb-3 text-sun">By product</p>
                            <ul className="space-y-1">
                              {products.map((p) => (
                                <li key={p.slug}>
                                  <Link
                                    href={`/category/${p.slug}`}
                                    className={cn(
                                      "block py-1 font-display text-lg font-black leading-tight tracking-tight transition-colors hover:text-peel",
                                      pathname === `/category/${p.slug}` && "text-peel",
                                    )}
                                  >
                                    {p.name}
                                  </Link>
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                        {themes.length > 0 && (
                          <div className="p-5">
                            <p className="label mb-3 text-peel">By theme</p>
                            <div className="grid grid-cols-[repeat(3,minmax(8.5rem,auto))] gap-x-8 gap-y-5">
                              {themes.map((t) => (
                                <div key={t.slug}>
                                  <Link href={`/collections/${t.slug}`} className="font-display text-sm font-black uppercase tracking-tight hover:text-peel">
                                    {t.name}
                                  </Link>
                                  {t.children.length > 0 && (
                                    <ul className="mt-1.5 space-y-1">
                                      {t.children.map((c) => (
                                        <li key={c.slug}>
                                          <Link href={`/collections/${c.slug}`} className="text-sm text-ink-soft hover:text-peel">
                                            {c.name}
                                          </Link>
                                        </li>
                                      ))}
                                    </ul>
                                  )}
                                </div>
                              ))}
                            </div>
                          </div>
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
              <div className="container-x flex flex-col justify-between py-8">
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

                {moreProducts.length > 0 && (
                  <div className="mt-8 border-t border-card/15 pt-6">
                    <p className="label mb-3 text-card/45">More products</p>
                    <ul className="flex flex-wrap gap-2">
                      {moreProducts.map((p) => (
                        <li key={p.slug}>
                          <Link
                            href={`/category/${p.slug}`}
                            onClick={() => setMenuOpenPath(null)}
                            className="inline-flex rounded-full border border-card/25 px-4 py-2 font-display text-base font-extrabold tracking-tight hover:border-peel hover:bg-peel"
                          >
                            {p.name}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                {themes.length > 0 && (
                  <div className="mt-8 border-t border-card/15 pt-6">
                    <p className="label mb-3 text-card/45">Shop by theme</p>
                    <ul className="space-y-4">
                      {themes.map((t) => (
                        <li key={t.slug}>
                          <Link
                            href={`/collections/${t.slug}`}
                            onClick={() => setMenuOpenPath(null)}
                            className="font-display text-xl font-extrabold tracking-tight hover:text-peel"
                          >
                            {t.name}
                          </Link>
                          {t.children.length > 0 && (
                            <ul className="mt-2 flex flex-wrap gap-2">
                              {t.children.map((c) => (
                                <li key={c.slug}>
                                  <Link
                                    href={`/collections/${c.slug}`}
                                    onClick={() => setMenuOpenPath(null)}
                                    className="inline-flex rounded-full border border-card/25 px-3 py-1.5 text-sm font-semibold text-card/85 hover:border-peel hover:bg-peel hover:text-card"
                                  >
                                    {c.name}
                                  </Link>
                                </li>
                              ))}
                            </ul>
                          )}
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
