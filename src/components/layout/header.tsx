"use client";

import { AnimatePresence, m } from "framer-motion";
import { Menu, Search, ShoppingBag, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { useCart } from "@/components/cart/cart-context";
import { mainNav } from "@/config/site";
import { cn } from "@/lib/utils";
import { CartDrawer } from "./cart-drawer";
import { BrandMark, Logo } from "./logo";

export function Header() {
  const pathname = usePathname();
  const { totalCount, openDrawer } = useCart();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpenPath, setMenuOpenPath] = useState<string | null>(null);
  const menuOpen = menuOpenPath === pathname;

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

          <nav aria-label="Main" className="hidden xl:block">
            <ul className="flex items-center gap-1">
              {mainNav.map((item) => {
                const active = item.href !== "/#offers" && (pathname === item.href || pathname.startsWith(`${item.href}/`));
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className={cn(
                        "rounded-full px-3.5 py-2 font-display text-[0.82rem] font-bold tracking-tight transition-colors hover:bg-ink hover:text-card",
                        active && "bg-ink text-card",
                      )}
                    >
                      {item.label}
                    </Link>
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
              className="grid size-10 place-items-center rounded-full border-2 border-ink bg-peel text-card transition-transform active:scale-95 xl:hidden md:size-11"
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
              className="absolute inset-x-0 top-full h-[calc(100dvh-4rem)] overflow-y-auto border-t-2 border-ink bg-ink text-card xl:hidden"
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
                        className="flex items-baseline justify-between border-b border-card/15 py-4 font-display text-2xl font-extrabold tracking-tight transition-colors hover:text-peel sm:text-3xl"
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
                      className="flex items-baseline justify-between py-4 font-display text-2xl font-extrabold tracking-tight text-peel sm:text-3xl"
                    >
                      Contact
                      <span className="label text-card/45">08</span>
                    </Link>
                  </li>
                </ul>
              </div>
            </m.nav>
          )}
        </AnimatePresence>
      </header>

      <CartDrawer />
    </>
  );
}
