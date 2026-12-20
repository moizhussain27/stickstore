import type { CartEvaluation } from "@/lib/promotions/engine";
import { cn, formatPrice } from "@/lib/utils";

/** Old price with a hand-drawn line struck through it. */
export function StruckPrice({ amount, className, lineClassName }: { amount: number; className?: string; lineClassName?: string }) {
  return (
    <s className={cn("relative inline-block whitespace-nowrap no-underline", className)}>
      <span className="sr-only">Old price </span>
      {formatPrice(amount)}
      <svg
        viewBox="0 0 100 30"
        preserveAspectRatio="none"
        aria-hidden
        className={cn("pointer-events-none absolute -inset-x-[4%] inset-y-0 h-full w-[108%] overflow-visible", lineClassName)}
      >
        <path d="M1 21 C 26 15, 62 13, 99 7" pathLength={1} className="anim-strike" />
      </svg>
    </s>
  );
}

/**
 * The discount, front and centre: old price struck out, new price, and what that saves.
 * Every figure comes from the validated bag; renders nothing when there's no discount.
 */
export function SavingsBanner({ evaluation }: { evaluation: CartEvaluation | null }) {
  if (!evaluation || evaluation.hasUnpricedItems) return null;
  const { grossSubtotal, payableSubtotal, freeItemCount, totalItemCount } = evaluation.totals;
  const saved = grossSubtotal - payableSubtotal;
  if (saved <= 0) return null;
  const percent = Math.floor((saved / grossSubtotal) * 100);

  return (
    <section
      aria-label="Your discount"
      className="relative rounded-3xl border-2 border-ink bg-peel px-5 pb-5 pt-6 text-card shadow-sticker-lg sm:px-8 sm:py-7"
    >
      <div className="lg:flex lg:items-end lg:justify-between lg:gap-10 lg:pr-44">
        <p className="flex flex-col font-display font-black leading-none tracking-tighter sm:flex-row sm:flex-wrap sm:items-baseline sm:gap-x-6">
          <StruckPrice
            amount={grossSubtotal}
            className="self-start sm:self-auto text-[clamp(1.6rem,4.4vw,3rem)] text-card/80"
            lineClassName="fill-none stroke-ink stroke-[4]"
          />
          <span className="sr-only">, now </span>
          <span className="studio-pop mt-2 whitespace-nowrap text-[min(15.5vw,3.4rem)] sm:text-[clamp(3.4rem,9vw,6.5rem)] [animation-delay:0.45s] sm:mt-0">
            {formatPrice(payableSubtotal)}
          </span>
        </p>
        <div className="mt-4 lg:mt-0 lg:pb-2">
          <p className="inline-block whitespace-nowrap rounded-full bg-ink px-4 py-2 font-display text-base font-extrabold tracking-tight sm:text-lg">
            You save {formatPrice(saved)}
          </p>
          {freeItemCount > 0 && (
            <p className="mt-2.5 font-display text-sm font-bold text-ink sm:text-base">
              {freeItemCount} of your {totalItemCount} items {freeItemCount === 1 ? "is" : "are"} free.
            </p>
          )}
        </div>
      </div>

      {percent > 0 && (
        <p className="anim-stick absolute -top-7 right-3 grid size-24 place-items-center rounded-full border-2 border-ink bg-sun text-center font-display font-black leading-none text-ink shadow-sticker-sm sm:-top-8 sm:right-8 sm:size-32 lg:top-1/2 lg:size-36 lg:-translate-y-1/2">
          <span>
            <span className="block text-[1.75rem] tracking-tighter sm:text-[2.5rem]">{percent}%</span>
            <span className="mt-0.5 block text-sm tracking-tight sm:text-lg">off</span>
          </span>
        </p>
      )}
    </section>
  );
}
