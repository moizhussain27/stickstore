"use client";

import { AnimatePresence, m } from "framer-motion";
import { Menu, ShoppingBag, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { mainNav } from "@/config/site";
import { cn } from "@/lib/utils";
import { CartDrawer } from "./cart-drawer";
import { Logo } from "./logo";

export function Header() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpenPath, setMenuOpenPath] = useState<string | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const menuOpen = menuOpenPath === pathname;
  const closeCart = useCallback(() => setCartOpen(false), []);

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
          scrolled || menuOpen ? "border-ink bg-paper" : "border-transparent bg-paper/0",
        )}
      >
        <div className="container-x flex h-16 items-center justify-between gap-6 md:h-[4.5rem]">
          <Logo />

          <nav aria-label="Main" className="hidden lg:block">
            <ul className="flex items-center gap-1">
              {mainNav.map((item) => {
                const active = item.href === pathname;
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className={cn(
                        "relative rounded-full px-4 py-2 text-[0.95rem] font-medium transition-colors hover:bg-ink hover:text-paper",
                        active && "bg-ink text-paper",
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
            <button
              type="button"
              onClick={() => setCartOpen(true)}
              className="relative inline-flex h-11 items-center gap-2 rounded-full border-2 border-ink bg-card px-4 font-semibold shadow-sticker-sm transition-transform hover:-translate-y-0.5 active:translate-y-0"
              aria-label="Open bag"
            >
              <ShoppingBag className="size-[1.15rem]" strokeWidth={2.4} />
              <span className="hidden sm:inline">Bag</span>
            </button>
            <button
              type="button"
              onClick={() => setMenuOpenPath((p) => (p === pathname ? null : pathname))}
              className="grid size-11 place-items-center rounded-full border-2 border-ink bg-sun lg:hidden"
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
              className="absolute inset-x-0 top-full h-[calc(100dvh-4rem)] overflow-y-auto border-t-2 border-ink bg-paper lg:hidden"
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25 }}
            >
              <ul className="container-x flex flex-col gap-1 py-8">
                {mainNav.map((item, i) => (
                  <m.li
                    key={item.href}
                    initial={{ opacity: 0, x: -16 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.04 * i + 0.05, ease: [0.22, 1, 0.36, 1] }}
                  >
                    <Link href={item.href} onClick={() => setMenuOpenPath(null)} className="flex items-baseline justify-between border-b border-line py-4 font-display text-4xl font-extrabold tracking-[-0.04em]">
                      {item.label}
                      <span className="label text-ink-mute">0{i + 1}</span>
                    </Link>
                  </m.li>
                ))}
              </ul>
            </m.nav>
          )}
        </AnimatePresence>
      </header>

      <CartDrawer open={cartOpen} onClose={closeCart} />
    </>
  );
}
