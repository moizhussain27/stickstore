"use client";

import {
  AlertTriangle,
  ArrowLeft,
  Gift,
  Loader2,
  Minus,
  Plus,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Trash2,
} from "lucide-react";
import Image from "next/image";
import { BagThumb, DesignLines } from "@/components/cart/bag-item-bits";
import { SLIP_GROUP, SLIP_SET, SLIP_SET_PRICE, offerLabelForCount } from "@/lib/promotions/engine";
import { itemPayable } from "@/lib/cart/allocate";
import Link from "next/link";
import { useCart } from "@/components/cart/cart-context";
import { BooksNotice, DeliveryRulesList, FreeDeliveryProgress, MinimumOrderNotice, PriceWithWas, SlipsNotice } from "@/components/cart/order-rules";
import { FillTheRest } from "@/components/cart/fill-the-rest";
import { TopUp } from "@/components/cart/top-up";
import { posterZoom } from "@/lib/catalog/mockup";
import { BrandMark } from "@/components/layout/logo";
import { ButtonLink } from "@/components/ui/button";
import { formatPrice } from "@/lib/utils";

export function CartPageView() {
  const {
    items,
    evaluation,
    isValidating,
    validationError,
    totalCount,
    freeCount,
    updateQty,
    removeItem,
    clearCart,
    revalidate,
  } = useCart();

  if (items.length === 0) {
    return (
      <div className="mx-auto flex max-w-lg flex-col items-center rounded-[1.75rem] border-2 border-ink bg-card px-8 py-16 text-center shadow-sticker">
        <BrandMark variant="stacked" tone="light" alt="STICKSTORE" className="h-24 w-auto" />
        <h2 className="mt-6 text-2xl font-black sm:text-3xl">Your bag is empty.</h2>
        <p className="mt-3 text-sm leading-relaxed text-ink-soft">
          Add posters, keychains, sticker packs, or coloring books to see automatic offers calculated per product type.
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <ButtonLink href="/shop" size="lg">
            Browse the Shop
          </ButtonLink>
          <ButtonLink href="/#offers" size="lg" variant="outline">
            See Offers
          </ButtonLink>
        </div>
      </div>
    );
  }

  const evalByVariant = new Map((evaluation?.items ?? []).map((l) => [l.variantId, l]));
  const freeItems = evaluation?.freeItems ?? [];
  // "Fill the rest" already covers its own group.
  const filling = new Set(evaluation?.fill?.map((f) => f.promoGroup));
  const hints = (evaluation?.nextTierHints ?? []).filter((h) => !filling.has(h.promoGroup));
  const issues = evaluation?.issues ?? [];
  // The minimum order has its own notice.
  const blockers = evaluation && !evaluation.canCheckout ? issues.filter((i) => i.code !== "BELOW_MINIMUM") : [];

  return (
    <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
      {/* Left column: Upsell hints, Purchased items, Free items */}
      <div className="min-w-0 space-y-6 lg:col-span-8">
        {/* Server sync badge + validation error */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex items-center gap-2 rounded-full border-2 border-ink bg-card px-3.5 py-1.5 text-xs font-semibold">
            {isValidating ? (
              <>
                <Loader2 className="size-3.5 animate-spin text-peel" />
                <span>Validating pricing &amp; offers on server…</span>
              </>
            ) : (
              <>
                <ShieldCheck className="size-3.5 text-leaf" />
                <span>Server-verified pricing &amp; offers</span>
              </>
            )}
          </div>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={revalidate}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink-soft hover:text-ink"
            >
              <RefreshCw className="size-3.5" />
              Refresh
            </button>
            <button
              type="button"
              onClick={clearCart}
              className="text-xs font-semibold text-ink-mute underline underline-offset-4 hover:text-peel"
            >
              Clear bag
            </button>
          </div>
        </div>

        {validationError && (
          <div className="flex items-center gap-2.5 rounded-2xl border-2 border-peel bg-peel-soft p-4 text-sm font-medium text-peel">
            <AlertTriangle className="size-5 shrink-0" />
            <span>{validationError}</span>
          </div>
        )}

        <FillTheRest />

        {/* Next-tier upsell hints */}
        {hints.length > 0 && (
          <ul className="space-y-2.5">
            {hints.map((hint) => (
              <li
                key={hint.productId}
                className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border-2 border-ink bg-peel-soft px-5 py-3.5 shadow-sticker-sm"
              >
                <div className="min-w-0">
                  <p className="flex items-center gap-1.5 font-display text-xs font-black uppercase tracking-wide text-peel">
                    <Sparkles className="size-3.5" />
                    {hint.nextAreFree ? "Your next pick is free" : `Close to ${hint.promotionName}`}
                  </p>
                  <p className="mt-1 text-sm text-ink">
                    {hint.nextAreFree ? (
                      <>
                        Add <strong>{hint.addMore}</strong> more <strong>{offerLabelForCount(hint.productName, hint.addMore)}</strong> — any design —{" "}
                        and {hint.addMore === 1 ? "it's" : "they're"} <strong>free</strong>.
                      </>
                    ) : (
                      <>
                        Add <strong>{hint.addMore}</strong> more <strong>{offerLabelForCount(hint.productName, hint.addMore)}</strong> (any designs) to get{" "}
                        <strong>{hint.targetFreeQuantity} free</strong> (+{hint.extraFreeGained}).
                      </>
                    )}
                  </p>
                </div>
                <ButtonLink href={hint.browseHref} size="sm" variant="ink">
                  Pick designs
                </ButtonLink>
              </li>
            ))}
          </ul>
        )}

        {/* Purchased items list */}
        <section aria-labelledby="purchased-heading" className="rounded-3xl border-2 border-ink bg-card p-5 shadow-sticker-sm sm:p-6">
          <div className="mb-4 flex items-baseline justify-between border-b border-line pb-3">
            <h2 id="purchased-heading" className="font-display text-lg font-black uppercase tracking-tight">
              Purchased Items ({totalCount})
            </h2>
            <span className="label text-ink-mute">Paid qty</span>
          </div>

          <ul className="divide-y divide-line">
            {items.map((item) => {
              const line = evalByVariant.get(item.variantId);
              const unitPrice = line ? line.unitPrice : item.unitPrice;
              const listPrice = line?.listPrice ?? unitPrice;
              const payable = line ? itemPayable(item, items, line) : unitPrice !== null ? unitPrice * item.quantity : null;
              const lineIssues = issues.filter((i) => i.variantId === item.variantId);

              return (
                <li key={item.key} className="py-5 first:pt-2 last:pb-1">
                  <div className="flex gap-4 sm:gap-5">
                    <Link
                      href={`/product/${item.productSlug}`}
                      className="relative h-28 w-24 shrink-0 overflow-hidden rounded-2xl border-2 border-ink bg-paper-deep"
                    >
                      <BagThumb item={item} sizes="96px" />
                    </Link>

                    <div className="flex min-w-0 flex-1 flex-col justify-between">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <Link
                            href={`/product/${item.productSlug}`}
                            className="font-display text-base font-extrabold hover:text-peel sm:text-lg"
                          >
                            {item.productName}
                          </Link>
                          <p className="mt-0.5 text-xs font-medium text-ink-soft sm:text-sm">{item.variantName}</p>
                          <DesignLines item={item} max={4} />
                          <div className="mt-2 flex flex-wrap gap-1.5">
                            {/* Shown once the server has checked the bag, so it never says the wrong thing first. */}
                            {line &&
                              (line.eligibleForOffers ? (
                                <span className="rounded-full bg-peel-soft px-2.5 py-0.5 font-display text-[0.65rem] font-bold uppercase tracking-wider text-peel">
                                  {line.freeQuantity > 0
                                    ? `${line.freeQuantity} of these free`
                                    : "Offer eligible · mix with any design"}
                                </span>
                              ) : (
                                <span className="rounded-full bg-paper-deep px-2.5 py-0.5 font-display text-[0.65rem] font-bold uppercase tracking-wider text-ink-soft">
                                  {line.promoGroup === SLIP_GROUP ? `Any ${SLIP_SET} for ${formatPrice(SLIP_SET * SLIP_SET_PRICE)}` : "Not part of offers"}
                                </span>
                              ))}
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => removeItem(item.key)}
                          className="grid size-8 place-items-center rounded-full text-ink-mute transition-colors hover:bg-peel-soft hover:text-peel"
                          aria-label={`Remove ${item.productName}`}
                        >
                          <Trash2 className="size-4" />
                        </button>
                      </div>

                      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                        <div className="inline-flex items-center rounded-full border-2 border-ink bg-paper">
                          <button
                            type="button"
                            onClick={() => updateQty(item.key, item.quantity - 1)}
                            className="grid size-9 place-items-center rounded-l-full hover:bg-card"
                            aria-label="Decrease quantity"
                          >
                            <Minus className="size-4" />
                          </button>
                          <span className="min-w-10 text-center font-mono text-sm font-bold">{item.quantity}</span>
                          <button
                            type="button"
                            onClick={() => updateQty(item.key, item.quantity + 1)}
                            className="grid size-9 place-items-center rounded-r-full hover:bg-card"
                            aria-label="Increase quantity"
                          >
                            <Plus className="size-4" />
                          </button>
                        </div>

                        <div className="text-right">
                          <p className="font-mono text-base font-bold">
                            {payable !== null ? (
                              <PriceWithWas price={payable} was={listPrice !== null ? listPrice * item.quantity : null} wasClassName="text-sm" />
                            ) : (
                              <span className="text-sm text-ink-mute">{evaluation ? "Ask us" : "…"}</span>
                            )}
                          </p>
                          {unitPrice !== null && (
                            <p className="font-mono text-xs text-ink-mute">
                              <PriceWithWas price={unitPrice} was={listPrice} /> each
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>

                  {lineIssues.length > 0 && (
                    <div className="mt-3 rounded-xl border border-peel/40 bg-peel-soft/70 px-3.5 py-2 text-xs font-medium text-peel">
                      {lineIssues.map((iss, idx) => (
                        <p key={idx}>{iss.message}</p>
                      ))}
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        </section>

        {/* Dedicated Unlocked Free Items section */}
        {freeItems.length > 0 && (
          <section
            aria-labelledby="free-items-heading"
            className="rounded-3xl border-2 border-ink bg-ink p-5 text-card shadow-sticker sm:p-6"
          >
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-card/15 pb-3">
              <h2 id="free-items-heading" className="flex items-center gap-2 font-display text-lg font-black uppercase tracking-tight">
                <Gift className="size-5 text-peel" />
                Unlocked Free Items ({freeCount})
              </h2>
              <span className="label text-peel">Cheapest picks in each offer type & size</span>
            </div>

            <ul className="divide-y divide-card/15">
              {freeItems.map((free) => (
                <li key={free.key} className="flex items-center gap-4 py-4 first:pt-1 last:pb-1">
                  <div className="relative h-20 w-16 shrink-0 overflow-hidden rounded-xl border border-card/25 bg-card/10">
                    {free.imageUrl && (
                      <Image src={free.imageUrl} alt={free.productName} fill sizes="64px" className={`object-cover ${posterZoom(free.imageUrl)}`} />
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full bg-peel px-2.5 py-0.5 font-display text-xs font-black uppercase tracking-wide text-card">
                        FREE ×{free.quantity}
                      </span>
                      <p className="font-display text-sm font-extrabold sm:text-base">{free.productName}</p>
                    </div>
                    <p className="mt-1 text-xs text-card/75">
                      {free.variantName} · Applied: <strong>{free.summaryLabel}</strong>
                    </p>
                  </div>

                  <div className="shrink-0 text-right">
                    <p className="font-mono text-sm font-bold text-peel">FREE</p>
                    {free.totalValue !== null && (
                      <p className="font-mono text-xs text-card/50 line-through">{formatPrice(free.totalValue)}</p>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          </section>
        )}

        <Link
          href="/shop"
          className="inline-flex items-center gap-2 font-display text-sm font-bold text-ink underline decoration-2 underline-offset-4 hover:text-peel"
        >
          <ArrowLeft className="size-4" />
          Continue shopping
        </Link>
      </div>

      {/* Right column: Sticky Server-Validated Order Summary */}
      <aside className="lg:sticky lg:top-24 lg:col-span-4">
        <div className="rounded-3xl border-2 border-ink bg-card p-6 shadow-sticker">
          <h2 className="border-b border-line pb-4 font-display text-xl font-black uppercase tracking-tight">
            Order Summary
          </h2>

          <dl className="mt-5 space-y-3 text-sm">
            <div className="flex justify-between text-ink-soft">
              <dt>Paid items</dt>
              <dd className="font-mono font-semibold text-ink">{evaluation?.totals.paidItemCount ?? totalCount}</dd>
            </div>
            <div className="flex justify-between text-peel">
              <dt>Free offer items</dt>
              <dd className="font-mono font-bold">+{evaluation?.totals.freeItemCount ?? 0}</dd>
            </div>
            <div className="flex justify-between border-b border-line pb-3 font-medium text-ink">
              <dt>Total items delivered</dt>
              <dd className="font-mono font-bold">{evaluation?.totals.totalItemCount ?? totalCount}</dd>
            </div>

            <div className="flex justify-between text-ink-soft">
              <dt>Items</dt>
              <dd className="font-mono font-semibold text-ink">
                {evaluation && !evaluation.hasUnpricedItems ? (
                  <PriceWithWas price={evaluation.totals.payableSubtotal} was={evaluation.totals.grossSubtotal} />
                ) : evaluation ? (
                  "Ask us"
                ) : (
                  "…"
                )}
              </dd>
            </div>
            <div className="flex justify-between font-medium text-peel">
              <dt>You save</dt>
              <dd className="font-mono font-bold">
                {evaluation && !evaluation.hasUnpricedItems
                  ? evaluation.totals.discountTotal > 0
                    ? formatPrice(evaluation.totals.discountTotal)
                    : formatPrice(0)
                  : evaluation && evaluation.totals.freeItemCount > 0
                    ? `${evaluation.totals.freeItemCount} free`
                    : evaluation
                      ? "—"
                      : "…"}
              </dd>
            </div>
            <div className="flex justify-between text-ink-soft">
              <dt>Delivery (COD)</dt>
              <dd className="font-mono font-semibold text-ink">
                {evaluation && !evaluation.hasUnpricedItems
                  ? evaluation.totals.shippingTotal === 0
                    ? "Free"
                    : formatPrice(evaluation.totals.shippingTotal)
                  : evaluation
                    ? "Calculated at checkout"
                    : "…"}
              </dd>
            </div>

            <div className="flex items-baseline justify-between border-t-2 border-ink pt-4">
              <dt className="font-display text-base font-black uppercase">Final Total</dt>
              <dd className="font-mono text-2xl font-bold text-ink">
                {evaluation && !evaluation.hasUnpricedItems
                  ? formatPrice(evaluation.totals.finalTotal)
                  : evaluation
                    ? "—"
                    : "…"}
              </dd>
            </div>
          </dl>

          <MinimumOrderNotice evaluation={evaluation} className="mt-5" />
          <FreeDeliveryProgress evaluation={evaluation} className="mt-5" />
          <BooksNotice evaluation={evaluation} className="mt-5" />
          <SlipsNotice evaluation={evaluation} className="mt-5" />
          <TopUp className="mt-3" />

          {/* Issues blocking checkout */}
          {blockers.length > 0 && (
            <div className="mt-5 rounded-2xl border border-peel/40 bg-peel-soft p-4 text-xs leading-relaxed text-peel">
              <p className="font-display font-extrabold uppercase tracking-wide">Cannot proceed to checkout yet</p>
              <ul className="mt-1.5 list-disc space-y-1 pl-4">
                {blockers.slice(0, 3).map((iss, i) => (
                  <li key={i}>{iss.message}</li>
                ))}
              </ul>
            </div>
          )}

          {/* Checkout CTA */}
          <div className="mt-6">
            {evaluation && evaluation.minOrder.missing > 0 ? (
              <ButtonLink href="/shop" size="lg" className="w-full">
                Add more items
              </ButtonLink>
            ) : (
              <ButtonLink href="/checkout" size="lg" className="w-full">
                Go to checkout
              </ButtonLink>
            )}
          </div>

          {evaluation && <DeliveryRulesList rules={evaluation.delivery} className="mt-5 border-t border-line pt-4" />}
        </div>
      </aside>
    </div>
  );
}
