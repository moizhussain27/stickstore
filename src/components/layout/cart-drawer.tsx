"use client";

import { AnimatePresence, m } from "framer-motion";
import { ShoppingBag, X } from "lucide-react";
import Link from "next/link";
import { useEffect } from "react";
import { buttonClass } from "@/components/ui/button";
import { SunSticker } from "@/components/ui/stickers";

/**
 * Slide-in cart drawer. Phase 1 renders the shell + empty state;
 * Phase 3 connects it to the cart store and promotion engine.
 */
export function CartDrawer({ open, onClose }: { open: boolean; onClose: () => void }) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[60]" role="dialog" aria-modal="true" aria-label="Shopping bag">
          <m.button
            type="button"
            aria-label="Close bag"
            className="absolute inset-0 bg-ink/40"
            onClick={onClose}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          />
          <m.aside
            className="absolute inset-y-0 right-0 flex w-full max-w-md flex-col border-l-2 border-ink bg-paper"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 380, damping: 38 }}
          >
            <header className="flex items-center justify-between border-b-2 border-ink px-5 py-4">
              <h2 className="flex items-center gap-2 text-2xl font-extrabold">
                <ShoppingBag className="size-5" strokeWidth={2.5} /> Your bag
              </h2>
              <button type="button" onClick={onClose} className="grid size-10 place-items-center rounded-full border-2 border-ink bg-card transition-transform hover:rotate-90" aria-label="Close bag">
                <X className="size-5" />
              </button>
            </header>

            <div className="flex flex-1 flex-col items-center justify-center gap-5 px-8 text-center">
              <m.div initial={{ scale: 0.6, rotate: -20 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: "spring", stiffness: 260, damping: 14, delay: 0.15 }}>
                <SunSticker className="size-28" />
              </m.div>
              <div className="space-y-2">
                <p className="font-display text-2xl font-extrabold tracking-tight">Nothing in here yet.</p>
                <p className="text-ink-soft">Grab a poster or two. Buy one, and the second one&apos;s on us.</p>
              </div>
              <Link href="/#featured" onClick={onClose} className={buttonClass("primary", "md")}>
                See what&apos;s new
              </Link>
            </div>
          </m.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
