"use client";

import { ArrowRight, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { StruckPrice } from "@/components/checkout/savings-banner";
import { buttonClass } from "@/components/ui/button";
import type { WelcomeOffer } from "@/lib/catalog/welcome-offer";
import { cn, formatPrice } from "@/lib/utils";

const DELAY_MS = 2200;
const SEEN_KEY = "stickstore:offer-seen";

/** Browsing pages only: never over a product, the bag, the studio or checkout. */
const showsOn = (path: string) => path === "/" || path === "/shop" || /^\/(category|collections)\//.test(path);

const posters = [
  { src: "/images/offer/football.webp", className: "-left-14 top-3", tilt: -16, delay: 0.5 },
  { src: "/images/offer/car.webp", className: "left-14 top-4", tilt: 15, delay: 0.62 },
  { src: "/images/offer/anime.webp", className: "left-0 top-0", tilt: -2, delay: 0.74 },
];

const colours = ["bg-sun", "bg-card", "bg-leaf", "bg-peel", "bg-[#3b82f6]"];
/** Fixed ring of confetti, so the server and the browser agree on it. */
const confetti = Array.from({ length: 22 }, (_, i) => {
  const angle = (i / 22) * Math.PI * 2;
  const reach = 250 + ((i * 47) % 110);
  return {
    x: Math.round(Math.cos(angle) * reach),
    y: Math.round(Math.sin(angle) * reach * 1.15),
    turn: 180 + ((i * 83) % 360),
    delay: 0.25 + (i % 5) * 0.04,
    className: cn(colours[i % colours.length], i % 3 === 0 ? "size-2.5 rounded-full" : "h-2 w-3.5 rounded-[2px]"),
  };
});

/**
 * Welcome offer, shown once per visit shortly after the page opens. A native modal
 * <dialog>, so Escape, focus and the page behind it are handled by the browser.
 */
export function OfferPopup({ offer }: { offer: WelcomeOffer }) {
  const path = usePathname();
  const eligible = showsOn(path);
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!eligible) return;
    const seen = () => {
      try {
        return sessionStorage.getItem(SEEN_KEY) === offer.id;
      } catch {
        return true; // storage blocked: we couldn't remember the visitor closed it, so don't show it
      }
    };
    if (seen()) return;
    const timer = setTimeout(() => {
      const busy = document.querySelector('[aria-modal="true"]') || document.activeElement?.matches("input, textarea, select");
      const over = offer.endsAt !== null && Date.parse(offer.endsAt) <= Date.now();
      if (busy || over || seen()) return;
      sessionStorage.setItem(SEEN_KEY, offer.id);
      setOpen(true);
    }, DELAY_MS);
    return () => clearTimeout(timer);
  }, [eligible, offer.id, offer.endsAt]);

  // Open the dialog and hold the page still, without the jump from the scrollbar disappearing.
  useEffect(() => {
    const el = dialog.current;
    if (!open || !el) return;
    const { body, documentElement: html } = document;
    const gap = window.innerWidth - html.clientWidth;
    el.showModal();
    el.focus(); // the card itself, so no button looks pre-selected
    html.style.overflow = "hidden";
    body.style.paddingRight = gap ? `${gap}px` : "";
    return () => {
      html.style.overflow = "";
      body.style.paddingRight = "";
      el.close();
    };
  }, [open]);

  const close = useCallback(() => setOpen(false), []);

  if (!open || !eligible) return null;

  return (
    <dialog
      ref={dialog}
      tabIndex={-1}
      aria-labelledby="offer-title"
      onClose={close}
      onClick={(e) => e.target === e.currentTarget && close()}
      className="offer-dialog m-auto max-h-none max-w-none overflow-visible bg-transparent p-0 text-card outline-none"
    >
      <div className="anim-pop relative mt-16 w-[min(90vw,29rem)] [@media(max-height:700px)]:mt-6">
        <span aria-hidden className="pointer-events-none absolute left-1/2 top-1/2 z-30">
          {confetti.map((c, i) => (
            <span
              key={i}
              className={cn("anim-burst absolute", c.className)}
              style={{ ["--x" as string]: `${c.x}px`, ["--y" as string]: `${c.y}px`, ["--turn" as string]: `${c.turn}deg`, animationDelay: `${c.delay}s` }}
            />
          ))}
        </span>

        {/* Posters fanned out over the top edge */}
        <div aria-hidden className="absolute -top-28 left-1/2 z-10 -ml-12 w-24 sm:-top-32 sm:-ml-14 sm:w-28 [@media(max-height:700px)]:-top-11 [@media(max-height:700px)]:-ml-7 [@media(max-height:700px)]:w-14">
          {posters.map((p) => (
            <span key={p.src} className={cn("absolute w-full", p.className)}>
              <span className="anim-drop block" style={{ animationDelay: `${p.delay}s` }}>
                <span className="relative block aspect-[7/10] border-4 border-card bg-card shadow-lift" style={{ transform: `rotate(${p.tilt}deg)` }}>
                  <Image src={p.src} alt="" fill sizes="112px" className="object-cover" />
                </span>
              </span>
            </span>
          ))}
        </div>

        <button
          type="button"
          onClick={close}
          aria-label="Close offer"
          className="absolute -right-2 -top-4 z-20 grid size-11 place-items-center rounded-full border-2 border-ink bg-card text-ink shadow-sticker-sm transition-transform hover:rotate-90 sm:-right-4"
        >
          <X className="size-5" strokeWidth={2.5} />
        </button>

        <div className="relative overflow-hidden rounded-[2rem] border-[5px] border-card bg-peel shadow-[0_30px_70px_-20px_rgb(17_17_17/0.7)]">
          <span aria-hidden className="offer-rays absolute left-1/2 top-1/2 -ml-[30rem] -mt-[30rem] size-[60rem] opacity-60" />
          <div className="relative px-5 pb-6 pt-14 text-center sm:px-9 sm:pb-8 sm:pt-16 [@media(max-height:700px)]:pb-3">
            <h2 id="offer-title" className="font-display font-black">
              <span className="block text-lg leading-tight tracking-tight sm:text-xl">Buy {offer.buy} posters, get</span>
              <span className="mt-1 block text-[min(21vw,6.2rem)] uppercase [@media(max-height:700px)]:text-[min(15.5vw,5rem)] leading-[0.86] tracking-[-0.06em] text-sun [text-shadow:4px_4px_0_var(--color-ink)]">
                {offer.free} free
              </span>
            </h2>

            <p className="mt-5 flex flex-wrap items-baseline justify-center gap-x-4 font-display font-black leading-none tracking-tighter">
              <StruckPrice amount={offer.was} className="text-xl text-card/85 sm:text-2xl" lineClassName="fill-none stroke-ink stroke-[5]" />
              <span className="sr-only">, now </span>
              <span className="text-[2.6rem] sm:text-5xl">{formatPrice(offer.now)}</span>
            </p>
            <p className="mt-2 text-sm font-medium sm:text-base">
              {offer.total} {offer.label}. Only {formatPrice(offer.now / offer.total)} each.
            </p>

            {offer.endsAt && <Countdown endsAt={offer.endsAt} onEnd={close} />}

            <Link href={offer.href} onClick={close} className={buttonClass("ink", "lg", "mt-5 w-full !bg-sun !text-ink !shadow-sticker")}>
              Choose my posters
              <ArrowRight className="size-5 transition-transform duration-300 group-hover/btn:translate-x-1" strokeWidth={2.5} />
            </Link>
            <button type="button" onClick={close} className="mt-3 min-h-9 px-3 text-sm font-semibold underline underline-offset-4">
              Maybe later
            </button>
            <p className="mt-1 text-xs text-card/90">Delivery is extra. All {offer.total} in the same size.</p>
          </div>
        </div>
      </div>
    </dialog>
  );
}

/** Time left until the offer's real end date. */
function Countdown({ endsAt, onEnd }: { endsAt: string; onEnd: () => void }) {
  const end = Date.parse(endsAt);
  const [left, setLeft] = useState(() => end - Date.now());
  useEffect(() => {
    const timer = setInterval(() => {
      const ms = end - Date.now();
      if (ms <= 0) onEnd();
      else setLeft(ms);
    }, 1000);
    return () => clearInterval(timer);
  }, [end, onEnd]);

  const s = Math.max(0, Math.floor(left / 1000));
  const parts = [
    { label: "days", value: Math.floor(s / 86400) },
    { label: "hrs", value: Math.floor(s / 3600) % 24 },
    { label: "min", value: Math.floor(s / 60) % 60 },
    { label: "sec", value: s % 60 },
  ].filter((p, i) => i > 0 || p.value > 0);
  return (
    <div role="timer" aria-label="Time left on this offer" className="mt-4 flex justify-center gap-2">
      {parts.map((p) => (
        <span key={p.label} className="w-14 rounded-xl bg-card py-1.5 text-ink">
          <span className="block font-display text-xl font-black tabular-nums leading-tight">{String(p.value).padStart(2, "0")}</span>
          <span className="block text-[0.65rem] font-medium leading-tight">{p.label}</span>
        </span>
      ))}
    </div>
  );
}
