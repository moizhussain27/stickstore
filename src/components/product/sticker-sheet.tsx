"use client";

import { Minus, Plus, ShoppingBag } from "lucide-react";
import { useMemo, useState } from "react";
import { useCart } from "@/components/cart/cart-context";
import { DeliveryRulesList, type DeliveryRules } from "@/components/cart/order-rules";
import { ProductImage } from "@/components/product/product-image";
import { Button } from "@/components/ui/button";
import { productExtras } from "@/config/product-extras";
import { STICKER_GROUP, sheetStickers, stickersCost, type StickerLine } from "@/lib/catalog/stickers";
import { cn, formatPrice } from "@/lib/utils";
import type { Product, Promotion } from "@/types/catalog";

/** A sticker sheet's page: the whole sheet in the photo, every sticker on it sold separately. */
export function StickerSheet({
  product,
  promotions,
  deliveryRules,
  minOrderTotal,
}: {
  product: Product;
  promotions: Promotion[];
  deliveryRules: DeliveryRules;
  minOrderTotal: number;
}) {
  const { items, addItem, updateQty, openDrawer } = useCart();
  const size = productExtras[product.categorySlug]?.size;
  const stickers = useMemo(() => sheetStickers(product), [product]);
  // The whole sheet and the photos of it in use; each sticker's own picture is in the list below.
  const photos = useMemo(() => {
    const names = new Set(product.variants.map((v) => v.name.toLowerCase()));
    const shots = product.images.filter((i) => !names.has((i.alt ?? "").toLowerCase()));
    return shots.length ? shots : product.images.slice(0, 1);
  }, [product]);
  const [shown, setShown] = useState(0);
  const photo = photos[shown] ?? photos[0];
  const offers = useMemo(() => promotions.filter((p) => p.productIds.includes(product.id)).sort((a, b) => a.buyQuantity - b.buyQuantity), [promotions, product.id]);

  const inBag = (s: StickerLine) => items.find((i) => i.key === s.variantId);
  const add = ({ max: _max, ...line }: StickerLine) => addItem({ ...line, quantity: 1 }, { quiet: true }); // eslint-disable-line @typescript-eslint/no-unused-vars
  const missing = stickers.filter((s) => !inBag(s));
  const picked = items.filter((i) => i.promoGroup === STICKER_GROUP).reduce((n, i) => n + i.quantity, 0);

  const prices = stickers.map((s) => s.unitPrice);
  const each = prices.length ? Math.min(...prices) : null;
  const set = offers[0] ? offers[0].buyQuantity + offers[0].freeQuantity : 0;
  // 1, a full offer set, and the whole sheet.
  const ladder = [...new Set([1, set, stickers.length])]
    .filter((n) => n > 0 && n <= stickers.length)
    .sort((a, b) => a - b)
    .map((n) => ({ n, ...stickersCost(prices.slice(0, n), offers) }));
  const now = stickersCost(Array<number>(picked).fill(each ?? 0), offers).pay;
  const nextIsFree = picked > 0 && stickersCost(Array<number>(picked + 1).fill(each ?? 0), offers).pay === now;

  return (
    <div className="grid gap-8 lg:grid-cols-12 lg:gap-12">
      <div className="lg:col-span-5">
        <div className="lg:sticky lg:top-28">
          <div className="relative aspect-[4/5] overflow-hidden rounded-[1.5rem] border-2 border-ink bg-paper-deep shadow-sticker">
            <ProductImage
              src={photo?.url ?? null}
              label={product.name}
              alt={photo?.alt ?? product.name}
              fill
              priority
              sizes="(min-width: 1024px) 40vw, 56vw"
              className="object-cover"
            />
          </div>
          {photos.length > 1 && (
            <ul className="mt-4 flex gap-3 overflow-x-auto pb-1">
              {photos.map((img, i) => (
                <li key={img.id}>
                  <button
                    type="button"
                    onClick={() => setShown(i)}
                    aria-label={img.alt ? `View: ${img.alt}` : `View image ${i + 1}`}
                    aria-pressed={i === shown}
                    className={cn(
                      "relative block h-20 w-16 overflow-hidden rounded-xl border-2 bg-paper-deep transition-all",
                      i === shown ? "border-peel ring-2 ring-peel/30" : "border-ink/40 hover:border-ink",
                    )}
                  >
                    <ProductImage src={img.url} label="" alt="" fill sizes="(min-width: 1024px) 384px, 250px" className="object-cover" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <div className="lg:col-span-7">
        <h1 className="text-[clamp(2.2rem,5vw,4.2rem)] font-black leading-[0.95] tracking-[-0.045em]">{product.name}</h1>
        <p className="mt-4 max-w-prose text-base leading-relaxed text-ink-soft">
          {product.description ?? "Laminated stickers, sold one by one. Pick only the ones you like."}
        </p>
        {size && (
          <p className="mt-3 text-sm text-ink-soft">
            <strong className="text-ink">Size:</strong> {size}
          </p>
        )}

        {stickers.length > 0 ? (
          <>
            <dl className="mt-6 flex max-w-xl divide-x-2 divide-ink rounded-2xl bg-sun py-4 text-ink">
              {ladder.map((r) => (
                <div key={r.n} className="flex-1 px-3 text-center sm:px-5">
                  <dt className="text-sm">{r.n === 1 ? "1 sticker" : r.n === stickers.length ? `All ${r.n}` : `Any ${r.n}`}</dt>
                  <dd className="mt-1 font-display text-xl font-black leading-none sm:text-2xl">
                    {formatPrice(r.pay)}
                    {r.pay < r.full && (
                      <s className="mt-1 block font-mono text-xs font-normal">
                        <span className="sr-only">instead of </span>
                        {formatPrice(r.full)}
                      </s>
                    )}
                  </dd>
                </div>
              ))}
            </dl>

            <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-3">
              <Button
                type="button"
                size="lg"
                onClick={() => {
                  missing.forEach(add);
                  openDrawer();
                }}
              >
                {missing.length === 0
                  ? "Whole sheet is in your bag"
                  : missing.length === stickers.length
                    ? `Get all ${stickers.length} · ${formatPrice(ladder[ladder.length - 1].pay)}`
                    : `Add the other ${missing.length}`}
              </Button>
              <p role="status" className="text-sm">
                {nextIsFree ? (
                  <strong className="text-peel">Your next sticker is free. Pick one.</strong>
                ) : picked > 0 ? (
                  <>
                    <strong>{picked}</strong> {picked === 1 ? "sticker" : "stickers"} in your bag, {formatPrice(now)}
                  </>
                ) : null}
              </p>
            </div>

            <h2 className="mt-10 text-2xl font-black tracking-[-0.03em]">Or pick your own</h2>
            <ul className="mt-4 grid grid-cols-2 gap-3 min-[420px]:grid-cols-3 sm:gap-4 xl:grid-cols-4">
              {stickers.map((s) => {
                const line = inBag(s);
                return (
                  <li key={s.variantId} className="flex flex-col rounded-2xl bg-card p-2">
                    <div className="relative aspect-square overflow-hidden rounded-xl bg-paper-deep">
                      <ProductImage src={s.imageUrl} label={s.variantName} alt={`${s.variantName} sticker`} fill sizes="(min-width: 1024px) 14vw, (min-width: 420px) 30vw, 46vw" className="object-contain" />
                    </div>
                    <h3 className="line-clamp-2 flex-1 px-1 pb-2 pt-2 text-sm font-bold leading-snug">{s.variantName}</h3>
                    {line ? (
                      <div className="flex h-11 items-center justify-between rounded-full border-2 border-ink">
                        <button type="button" onClick={() => updateQty(line.key, line.quantity - 1)} aria-label={`One fewer ${s.variantName}`} className="grid h-full w-10 place-items-center hover:text-peel">
                          <Minus className="size-4" strokeWidth={2.5} />
                        </button>
                        <span className="font-display text-sm font-bold">{line.quantity}</span>
                        <button
                          type="button"
                          onClick={() => add(s)}
                          disabled={line.quantity >= s.max}
                          aria-label={`One more ${s.variantName}`}
                          className="grid h-full w-10 place-items-center hover:text-peel disabled:opacity-40"
                        >
                          <Plus className="size-4" strokeWidth={2.5} />
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => add(s)}
                        aria-label={`Add ${s.variantName}, ${formatPrice(s.unitPrice)}`}
                        className="flex h-11 items-center justify-center gap-1.5 whitespace-nowrap rounded-full bg-peel font-display text-sm font-bold text-card transition-colors hover:bg-peel-deep"
                      >
                        <Plus className="size-4" strokeWidth={3} aria-hidden />
                        {formatPrice(s.unitPrice)}
                      </button>
                    )}
                  </li>
                );
              })}
            </ul>
          </>
        ) : (
          <p className="mt-6 font-bold">These stickers are sold out right now.</p>
        )}

        <div className="mt-8 border-t border-line pt-5">
          <DeliveryRulesList rules={deliveryRules} />
          {minOrderTotal > 0 && (
            <p className="mt-2 flex items-start gap-2.5 text-xs leading-relaxed text-ink-soft">
              <ShoppingBag className="mt-0.5 size-4 shrink-0 text-ink" aria-hidden />
              <span>
                <strong className="text-ink">Minimum order:</strong> {formatPrice(minOrderTotal)}, together with anything else in your bag
              </span>
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
