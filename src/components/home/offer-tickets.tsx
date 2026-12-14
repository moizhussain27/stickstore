"use client";

import { m } from "framer-motion";
import type { Promotion } from "@/types/catalog";

const skins = [
  "bg-sun text-ink",
  "bg-tomato text-ink",
  "bg-cobalt text-paper",
];
const tilts = [-3, 2, -1.5];

/** Offer tickets: slide/rotate in on scroll, stub "tears" on hover. */
export function OfferTickets({ promotions }: { promotions: Promotion[] }) {
  return (
    <ul className="grid gap-6 md:grid-cols-3 md:gap-5">
      {promotions.map((p, i) => (
        <m.li
          key={p.id}
          initial={{ opacity: 0, y: 70, rotate: tilts[i % 3] * 4 }}
          whileInView={{ opacity: 1, y: 0, rotate: tilts[i % 3] }}
          viewport={{ once: true, margin: "0px 0px -15% 0px" }}
          transition={{ type: "spring", stiffness: 110, damping: 15, delay: i * 0.12 }}
          whileHover={{ rotate: 0, y: -6 }}
          className="group"
        >
          <div className={`ticket-edge relative flex overflow-hidden rounded-2xl ${skins[i % 3]}`}>
            <div className="flex-1 p-6 md:p-7">
              <p className="label opacity-70">Offer 0{i + 1}</p>
              <p className="mt-5 font-display text-[clamp(3.2rem,6vw,4.6rem)] font-extrabold leading-[0.85] tracking-[-0.06em]">
                Buy {p.buyQuantity}
              </p>
              <p className="mt-2 font-display text-2xl font-bold tracking-[-0.03em]">
                get {p.freeQuantity} free
              </p>
            </div>
            <div className="relative flex w-20 items-center justify-center border-l-2 border-dashed border-current/40 transition-transform duration-300 ease-[var(--ease-spring)] group-hover:translate-x-1.5 group-hover:rotate-3">
              <span className="label rotate-90 whitespace-nowrap text-[0.65rem]">
                +{p.freeQuantity} on us
              </span>
            </div>
          </div>
        </m.li>
      ))}
    </ul>
  );
}
