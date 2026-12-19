"use client";

import { ShoppingBag } from "lucide-react";
import { useState } from "react";
import { useCart } from "@/components/cart/cart-context";
import { FillButton, FillUndo } from "@/components/cart/fill-the-rest";
import { offerLabelFor } from "@/components/home/product-rail";
import { ProductCard } from "@/components/product/product-card";
import { Button } from "@/components/ui/button";
import { formatPrice } from "@/lib/utils";
import type { Product, Promotion } from "@/types/catalog";

const PAGE = 24;

/** A listing: 24 products at a time, add-to-bag on every card, and a running bag along the bottom. */
export function ProductGrid({ products, promotions }: { products: Product[]; promotions: Promotion[] }) {
  const [shown, setShown] = useState(PAGE);
  const left = products.length - shown;
  return (
    <>
      <ul className="grid grid-cols-2 gap-x-3.5 gap-y-9 md:grid-cols-3 md:gap-x-5 xl:grid-cols-4">
        {products.slice(0, shown).map((p, i) => (
          <li key={p.id}>
            <ProductCard product={p} index={i} offerLabel={offerLabelFor(p.id, promotions)} />
          </li>
        ))}
      </ul>
      {left > 0 && (
        <div className="mt-12 text-center">
          <Button type="button" variant="outline" onClick={() => setShown((n) => n + PAGE)}>
            Show {Math.min(PAGE, left)} more
          </Button>
          <p className="mt-3 text-xs text-ink-soft">
            {shown} of {products.length}
          </p>
        </div>
      )}
      <ListingBag />
    </>
  );
}

function ListingBag() {
  const { items, totalCount, evaluation, openDrawer } = useCart();
  if (items.length === 0) return null;
  // The bundle closest to being full.
  const offer = [...(evaluation?.fill ?? [])].sort((a, b) => a.add - b.add)[0];
  return (
    <div data-pick-bar className="sticky bottom-3 z-30 mx-auto mt-10 max-w-2xl rounded-3xl border-2 border-ink bg-card p-3 shadow-sticker">
      <FillUndo className="mb-2 empty:hidden" />
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2.5">
        <p role="status" className="min-w-0 pl-1 text-sm">
          {offer ? (
            <>
              <strong className="font-display font-black">
                {offer.have} of {offer.target} {offer.label}
              </strong>
              <span className="block text-xs text-ink-soft">Get {offer.target}, pay for {offer.paid}</span>
            </>
          ) : (
            <>
              <strong className="font-display font-black">{totalCount} in your bag</strong>
              {evaluation && !evaluation.hasUnpricedItems && (
                <span className="block font-mono text-xs text-ink-soft">{formatPrice(evaluation.totals.payableSubtotal)}</span>
              )}
            </>
          )}
        </p>
        <div className="flex gap-2 max-[430px]:w-full">
          {offer && (
            <FillButton offer={offer} className="max-[430px]:flex-1">
              Fill the rest
            </FillButton>
          )}
          <Button type="button" size="sm" variant="outline" onClick={openDrawer} className="h-11 whitespace-nowrap max-[430px]:flex-1">
            <ShoppingBag className="size-4" aria-hidden />
            View bag
          </Button>
        </div>
      </div>
    </div>
  );
}
