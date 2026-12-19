"use client";

import { Loader2, Wand2 } from "lucide-react";
import { useState } from "react";
import { useCart } from "@/components/cart/cart-context";
import { Button } from "@/components/ui/button";
import type { FillOffer } from "@/lib/cart/fill-bag";
import { cn, formatPrice } from "@/lib/utils";

/** The button itself, with its own loading and error state. */
export function FillButton({ offer, className, children }: { offer: FillOffer; className?: string; children: React.ReactNode }) {
  const { fillGroup, isValidating } = useCart();
  const [state, setState] = useState<"idle" | "busy" | "failed">("idle");
  const run = async () => {
    setState("busy");
    setState((await fillGroup(offer.promoGroup)) ? "idle" : "failed");
  };
  return (
    <Button type="button" size="sm" onClick={run} disabled={state === "busy" || isValidating} className={cn("h-11 whitespace-nowrap", className)}>
      {state === "busy" ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <Wand2 className="size-4" aria-hidden />}
      {state === "failed" ? "Try again" : children}
    </Button>
  );
}

/** "25 added. Undo" — shown until the bag changes again. */
export function FillUndo({ className }: { className?: string }) {
  const { lastFill } = useCart();
  return (
    <div role="status" className={className}>
      {lastFill && (
        <p className="flex items-center justify-between gap-3 rounded-2xl bg-leaf px-4 py-2 text-sm text-card">
          <span>
            <strong className="font-display font-black">{lastFill.count} added for you.</strong> Remove any you don&apos;t like.
          </span>
          <button type="button" onClick={lastFill.undo} className="min-h-10 shrink-0 font-display text-sm font-bold underline underline-offset-4">
            Undo
          </button>
        </p>
      )}
    </div>
  );
}

/** Bag panel: finish the bundle in one tap, with what it costs. */
export function FillTheRest({ className }: { className?: string }) {
  const { evaluation, lastFill } = useCart();
  const offers = evaluation?.fill ?? [];
  if (!offers.length && !lastFill) return null;
  return (
    <div className={cn("space-y-3", className)}>
      <FillUndo className="empty:hidden" />
      {offers.map((o) => (
        <section key={o.promoGroup} aria-label={`Fill the rest with ${o.label}`} className="rounded-2xl bg-sun p-4 text-ink">
          <div className="flex items-baseline justify-between gap-3">
            <h3 className="font-display text-base font-black">Tired of choosing?</h3>
            <p className="shrink-0 font-mono text-xs font-bold">
              {o.have}/{o.target}
            </p>
          </div>
          <div className="mt-2 h-2 overflow-hidden rounded-full bg-ink/15" aria-hidden>
            <div className="h-full rounded-full bg-ink" style={{ width: `${(o.have / o.target) * 100}%` }} />
          </div>
          <p className="mt-2.5 text-sm leading-snug">
            We&apos;ll add {o.add} more {o.label}
            {o.themes.length > 0 && o.themes.length <= 2 ? `, ${o.themes.join(" and ")} first` : ""}. You get {o.target} and <strong>pay for only {o.paid}</strong>.
          </p>
          <div className="mt-3">
            <FillButton offer={o}>
              Fill the rest · +{formatPrice(o.extraCost)}
            </FillButton>
          </div>
        </section>
      ))}
    </div>
  );
}
