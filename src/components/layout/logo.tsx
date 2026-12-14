import Link from "next/link";
import { cn } from "@/lib/utils";

/** Wordmark: "paper" set in ink, "riot" on a slightly crooked tomato sticker. */
export function Logo({ className, inverted }: { className?: string; inverted?: boolean }) {
  return (
    <Link href="/" aria-label="Paper Riot — home" className={cn("group inline-flex items-center font-display text-[1.45rem] font-extrabold leading-none tracking-[-0.05em]", className)}>
      <span className={inverted ? "text-paper" : "text-ink"}>paper</span>
      <span className="ml-1 inline-block -rotate-[5deg] rounded-[0.4rem] border-2 border-ink bg-tomato px-1.5 pb-[3px] pt-[1px] text-ink shadow-sticker-sm transition-transform duration-300 ease-[var(--ease-spring)] group-hover:rotate-[3deg] group-hover:scale-105">
        riot
      </span>
    </Link>
  );
}
