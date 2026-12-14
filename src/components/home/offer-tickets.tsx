"use client";

import { m } from "framer-motion";
import type { Promotion } from "@/types/catalog";

const skins = [
  "bg-card text-ink border-2 border-card",
  "bg-peel text-card border-2 border-peel",
  "bg-ink text-card border-2 border-card/30",
];
const tilts = [-2.5, 1.5, -1.5];

/** Animated offer tickets using STICKSTORE's Crisp White, Peel Red-Orange, and Jet Black palette. */
export function OfferTickets({ promotions }: { promotions: Promotion[] }) {
  return (
    <ul className="grid gap-6 md:grid-cols-3 md:gap-5">
      {promotions.map((p, i) => (
        <m.li
          key={p.id}
          initial={{ opacity: 0, y: 60, rotate: tilts[i % 3] * 3 }}
          whileInView={{ opacity: 1, y: 0, rotate: tilts[i % 3] }}
          viewport={{ once: true, margin: "0px 0px -15% 0px" }}
          transition={{ type: "spring", stiffness: 115, damping: 16, delay: i * 0.1 }}
          whileHover={{ rotate: 0, y: -6 }}
          className="group"
        >
          <div className={`ticket-edge relative flex overflow-hidden rounded-2xl ${skins[i % 3]}`}>
            <div className="flex-1 p-6 md:p-7">
              <p className="label opacity-70">Tier 0{i + 1}</p>
              <p className="mt-5 font-display text-[clamp(2.8rem,5.2vw,4.1rem)] font-black leading-[0.88] tracking-[-0.05em]">
                Buy {p.buyQuantity}
              </p>
              <p className="mt-2 font-display text-xl font-extrabold tracking-tight md:text-2xl">
                Get {p.freeQuantity} Free
              </p>
            </div>
            <div className="relative flex w-20 items-center justify-center border-l-2 border-dashed border-current/35 transition-transform duration-300 ease-[var(--ease-spring)] group-hover:translate-x-1 group-hover:rotate-2">
              <span className="label rotate-90 whitespace-nowrap text-[0.65rem]">
                +{p.freeQuantity} Free
              </span>
            </div>
          </div>
        </m.li>
      ))}
    </ul>
  );
}
