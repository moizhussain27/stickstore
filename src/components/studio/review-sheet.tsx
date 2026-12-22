"use client";

import { AnimatePresence, m } from "framer-motion";
import { MessageCircle, ShoppingBag, X, Zap } from "lucide-react";
import Image from "next/image";
import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import type { SideId } from "@/lib/studio/design";
import { useHydrated } from "@/lib/use-hydrated";
import { formatPrice } from "@/lib/utils";

type Props = {
  open: boolean;
  onClose: () => void;
  productName: string;
  variantName: string | null;
  lines: string[];
  previews: { side: SideId; src: string | null }[];
  unitPrice: number | null;
  quantity: number;
  setQuantity: (n: number) => void;
  offers: string[];
  needsArtwork: boolean;
  onAdd: () => void;
  onBuyNow: () => void;
};

export function ReviewSheet(p: Props) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const { open, onClose } = p;
  const hydrated = useHydrated();

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const t = setTimeout(() => closeRef.current?.focus(), 50);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      clearTimeout(t);
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  const total = p.unitPrice !== null ? p.unitPrice * p.quantity : null;

  if (!hydrated) return null;

  // Placed outside the studio, whose own layer would keep it under the page header.
  return createPortal(
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[60] flex items-end justify-center sm:items-center" role="dialog" aria-modal="true" aria-labelledby="studio-review-title">
          <m.button
            type="button"
            aria-label="Close review"
            tabIndex={-1}
            onClick={onClose}
            className="absolute inset-0 bg-black/70 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          />
          <m.div
            className="relative max-h-[92svh] w-full max-w-4xl overflow-y-auto rounded-t-[1.75rem] bg-[#121214] text-white ring-1 ring-white/10 sm:rounded-[1.75rem]"
            initial={{ y: 60, opacity: 0, scale: 0.98 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 40, opacity: 0 }}
            transition={{ type: "spring", damping: 28, stiffness: 260 }}
          >
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-white/10 bg-[#121214]/95 px-5 py-4 backdrop-blur sm:px-7">
              <div>
                <p className="font-mono text-[0.65rem] uppercase tracking-[0.2em] text-peel">Step 3 · Review</p>
                <h2 id="studio-review-title" className="font-display text-lg font-extrabold">
                  Check your design
                </h2>
              </div>
              <button ref={closeRef} type="button" onClick={onClose} className="grid size-10 place-items-center rounded-full hover:bg-white/10" aria-label="Close review">
                <X className="size-5" aria-hidden />
              </button>
            </div>

            <div className="grid gap-7 p-5 sm:p-7 md:grid-cols-[1.1fr_1fr]">
              <div className="grid content-start gap-3" style={{ gridTemplateColumns: p.previews.length > 1 ? "1fr 1fr" : "1fr" }}>
                {p.previews.map((pv, i) => (
                  <m.figure
                    key={pv.side}
                    initial={{ opacity: 0, y: 18, rotate: i ? 2 : -2 }}
                    animate={{ opacity: 1, y: 0, rotate: 0 }}
                    transition={{ delay: 0.1 + i * 0.08, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                    className="grid place-items-center rounded-2xl bg-[radial-gradient(circle_at_50%_40%,#2a2a2e,#141416)] p-5 ring-1 ring-white/10"
                  >
                    {pv.src ? (
                      <div className="relative aspect-[3/4] w-full">
                        <Image src={pv.src} alt={`${pv.side === "front" ? "Front" : "Back"} of your design`} fill unoptimized sizes="400px" className="object-contain drop-shadow-[0_20px_30px_rgba(0,0,0,0.6)]" />
                      </div>
                    ) : (
                      <p className="py-20 text-sm text-white/50">Preview unavailable</p>
                    )}
                    {p.previews.length > 1 && <figcaption className="mt-3 text-xs font-semibold uppercase tracking-[0.14em] text-white/50">{pv.side}</figcaption>}
                  </m.figure>
                ))}
              </div>

              <div className="flex flex-col">
                <p className="font-display text-xl font-extrabold">{p.productName}</p>
                {p.variantName && <p className="text-sm text-white/55">{p.variantName}</p>}
                <ul className="mt-4 space-y-1.5 text-sm text-white/70">
                  {p.lines.map((l) => (
                    <li key={l} className="border-l border-white/15 pl-3">
                      {l}
                    </li>
                  ))}
                </ul>

                {p.needsArtwork && (
                  <p className="mt-5 flex items-start gap-2.5 rounded-xl bg-[#25D366]/10 p-3 text-xs leading-relaxed text-[#7ee2a4] ring-1 ring-[#25D366]/30">
                    <MessageCircle className="mt-0.5 size-4 shrink-0" aria-hidden />
                    After you order, send your original photo/file on WhatsApp. We confirm the final design with you before printing.
                  </p>
                )}

                <div className="mt-6 flex items-center justify-between gap-4 border-t border-white/10 pt-5">
                  <div className="inline-flex items-center rounded-full bg-white/[0.05] ring-1 ring-white/10">
                    <button type="button" onClick={() => p.setQuantity(Math.max(1, p.quantity - 1))} className="grid size-10 place-items-center rounded-l-full text-lg hover:bg-white/10" aria-label="Decrease quantity">
                      −
                    </button>
                    <span className="min-w-9 text-center font-mono text-sm font-bold">{p.quantity}</span>
                    <button type="button" onClick={() => p.setQuantity(Math.min(50, p.quantity + 1))} className="grid size-10 place-items-center rounded-r-full text-lg hover:bg-white/10" aria-label="Increase quantity">
                      +
                    </button>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-white/50">{p.unitPrice !== null ? `${formatPrice(p.unitPrice)} each` : ""}</p>
                    <p className="font-mono text-2xl font-bold">{total !== null ? formatPrice(total) : "—"}</p>
                  </div>
                </div>
                {p.offers.length > 0 && <p className="mt-2 text-xs text-[#ff8a75]">Offer: {p.offers.join(" · ")} — mix & match applies in your bag.</p>}

                <div className="mt-6 grid gap-2.5 sm:grid-cols-2">
                  <button type="button" onClick={p.onAdd} className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-white px-5 font-display text-sm font-bold text-ink transition hover:bg-white/90">
                    <ShoppingBag className="size-4" aria-hidden />
                    Add to bag
                  </button>
                  <button type="button" onClick={p.onBuyNow} className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-peel px-5 font-display text-sm font-bold text-white transition hover:bg-[#f0472e]">
                    <Zap className="size-4" aria-hidden />
                    Buy now
                  </button>
                </div>
                <p className="mt-3 text-center text-[0.7rem] text-white/35">Cash on Delivery · final price confirmed at checkout</p>
              </div>
            </div>
          </m.div>
        </div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
