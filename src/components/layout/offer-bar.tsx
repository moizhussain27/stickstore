import { ArrowRight } from "lucide-react";
import Link from "next/link";
import type { WelcomeOffer } from "@/lib/catalog/welcome-offer";
import { formatPrice } from "@/lib/utils";

/** Slim strip above the header with the live offer. Scrolls away with the page; hidden when no offer is running. */
export function OfferBar({ offer }: { offer: WelcomeOffer | null }) {
  if (!offer) return null;
  return (
    <div data-offer-bar className="relative z-[51] bg-ink text-card">
      <Link href={offer.href} className="group container-x flex h-10 items-center justify-center gap-3 whitespace-nowrap text-xs sm:text-[0.82rem]">
        <span className="-rotate-2 rounded-full bg-sun px-2.5 py-1 font-display text-[0.68rem] font-black leading-none tracking-tight text-ink">
          {offer.free} FREE
        </span>
        <span>
          Buy {offer.buy} posters, get {offer.free} free
        </span>
        {offer.freeShippingOver !== null && (
          <span className="text-card/70 max-lg:hidden">Free delivery from {formatPrice(offer.freeShippingOver)}</span>
        )}
        <span className="inline-flex items-center gap-1 font-bold text-sun underline underline-offset-4">
          Choose <span className="max-sm:hidden">yours</span>
          <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden />
        </span>
      </Link>
    </div>
  );
}
