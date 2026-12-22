"use client";

import { Banknote, Camera, Gift, LayoutGrid } from "lucide-react";
import { useRef } from "react";
import { BrandMark } from "@/components/layout/logo";
import { orderSteps, reasons } from "@/config/home";
import { MQ, gsap, useGSAP } from "@/lib/motion/gsap";
import { cn, formatPrice } from "@/lib/utils";

const icons = { cash: Banknote, photo: Camera, offer: Gift, format: LayoutGrid };
const looks = [
  { card: "bg-sun text-ink", icon: "bg-ink text-sun", tilt: -1.5, shift: "" },
  { card: "bg-peel text-card", icon: "bg-card text-peel", tilt: 1.2, shift: "lg:ml-10" },
  { card: "bg-leaf text-card", icon: "bg-card text-leaf", tilt: -1, shift: "lg:ml-4" },
  { card: "bg-ink text-card", icon: "bg-sun text-ink", tilt: 1.4, shift: "lg:ml-14" },
];

/**
 * Why STICKSTORE: a sticky brand column (CSS sticky) beside the reasons, as big colour
 * stickers that get slapped onto the page one after another as they scroll into view.
 */
export function WhyUs({ codAdvance }: { codAdvance: number }) {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        gsap.utils.toArray<HTMLElement>("[data-reason]", root.current).forEach((item, i) => {
          const { tilt } = looks[i % looks.length];
          const tl = gsap.timeline({ scrollTrigger: { trigger: item, start: "top 88%", once: true } });
          tl.fromTo(item, { rotate: tilt * 9, scale: 1.18, autoAlpha: 0 }, { rotate: tilt, scale: 1, autoAlpha: 1, duration: 0.65, ease: "back.out(1.7)" })
            .fromTo(item.querySelector("[data-badge]"), { rotate: -120, scale: 0.3 }, { rotate: 0, scale: 1, duration: 0.6, ease: "back.out(2)" }, 0.2);
        });
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} className="relative overflow-x-clip py-24 md:py-36" aria-labelledby="why-title">
      <div className="container-x grid gap-14 md:grid-cols-12 md:gap-8">
        <div className="md:col-span-5">
          <div className="md:sticky md:top-32">
            <p className="label mb-4 flex items-center gap-3 text-ink-soft">
              <span className="h-px w-8 bg-ink" aria-hidden />
              Why choose us
            </p>
            <h2 id="why-title" className="text-[clamp(2.6rem,6vw,5.4rem)] font-black uppercase leading-[0.88] tracking-[-0.05em]">
              Printed <br />
              <span className="text-peel">your way.</span>
            </h2>
            <ol aria-label="How it works" className="mt-7 flex max-w-sm flex-wrap gap-2">
              {orderSteps.map((s, i) => (
                <li key={s} className="inline-flex items-center gap-2 rounded-full border border-line bg-card py-1.5 pl-1.5 pr-3.5 text-sm font-semibold shadow-paper">
                  <span aria-hidden className="grid size-6 place-items-center rounded-full bg-ink font-mono text-xs text-card">{i + 1}</span>
                  {s}
                </li>
              ))}
            </ol>
            <BrandMark
              variant="stacked"
              tone="light"
              alt="STICKSTORE"
              className="mt-10 hidden h-auto w-44 md:block lg:w-52"
              sizes="220px"
            />
          </div>
        </div>

        <ul className="space-y-4 md:col-span-7 md:space-y-5">
          {reasons.map((r, i) => {
            const look = looks[i % looks.length];
            const Icon = icons[r.icon];
            return (
              <li
                key={r.title}
                data-reason
                style={{ transform: `rotate(${look.tilt}deg)` }}
                className={cn("flex items-start gap-4 rounded-3xl border-2 border-ink p-5 shadow-sticker sm:gap-6 sm:p-7 lg:max-w-[38rem]", look.card, look.shift)}
              >
                <span data-badge aria-hidden className={cn("grid size-12 shrink-0 place-items-center rounded-2xl sm:size-16", look.icon)}>
                  <Icon className="size-6 sm:size-8" />
                </span>
                <div>
                  <h3 className="font-display text-[clamp(1.35rem,2.4vw,2rem)] font-black leading-[1.02]">{r.title}</h3>
                  <p className="mt-2 max-w-md text-[0.95rem] leading-relaxed sm:text-base">
                    {r.body}
                    {r.icon === "cash" && codAdvance > 0 && ` ${formatPrice(codAdvance)} of your total is paid in advance to confirm the order.`}
                  </p>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
