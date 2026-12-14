"use client";

import { Check, Gift, Minus, PackageCheck, Plus, ShoppingBag, Sparkles, Truck } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import { useCart } from "@/components/cart/cart-context";
import { Button } from "@/components/ui/button";
import { calculateBestFreeUnits } from "@/lib/promotions/engine";
import { cn, formatPrice } from "@/lib/utils";
import type { Product, Promotion } from "@/types/catalog";

/** Extract ordered option groups (e.g., Chain: ["With chain", "Without chain"]) from variants. */
function extractOptionGroups(product: Product) {
  const map = new Map<string, string[]>();
  for (const v of product.variants) {
    for (const [k, val] of Object.entries(v.options)) {
      const existing = map.get(k) ?? [];
      if (!existing.includes(val)) existing.push(val);
      map.set(k, existing);
    }
  }
  return Array.from(map.entries()).map(([name, values]) => ({ name, values }));
}

export function ProductDetail({
  product,
  promotions,
}: {
  product: Product;
  promotions: Promotion[];
}) {
  const { addItem } = useCart();
  const optionGroups = useMemo(() => extractOptionGroups(product), [product]);
  const [selectedOptions, setSelectedOptions] = useState<Record<string, string>>(
    () => product.variants[0]?.options ?? {},
  );
  const [activeImgIdx, setActiveImgIdx] = useState(0);
  const [qty, setQty] = useState(1);
  const [justAdded, setJustAdded] = useState(false);

  const selectedVariant = useMemo(() => {
    if (optionGroups.length === 0) return product.variants[0];
    return (
      product.variants.find((v) =>
        optionGroups.every((g) => v.options[g.name] === selectedOptions[g.name]),
      ) ?? product.variants[0]
    );
  }, [optionGroups, product.variants, selectedOptions]);

  const activePrice = selectedVariant?.price ?? product.basePrice;
  const formattedPrice = formatPrice(activePrice);
  const formattedCompare = formatPrice(product.compareAtPrice);
  const outOfStock = Boolean(selectedVariant?.trackStock && (selectedVariant.stock ?? 0) <= 0);
  const lowStock = Boolean(
    selectedVariant?.trackStock && selectedVariant.stock > 0 && selectedVariant.stock <= 10,
  );
  const maxQty = selectedVariant?.trackStock ? Math.max(1, selectedVariant.stock) : 99;

  const eligiblePromos = useMemo(
    () =>
      promotions
        .filter((p) => p.productIds.includes(product.id))
        .sort((a, b) => a.buyQuantity - b.buyQuantity),
    [promotions, product.id],
  );

  const activeImage = product.images[activeImgIdx] ?? product.images[0];

  const handleSelectOption = (groupName: string, value: string) => {
    setSelectedOptions((prev) => ({ ...prev, [groupName]: value }));
  };

  const handleAddToBag = () => {
    if (!selectedVariant || outOfStock) return;
    addItem({
      productId: product.id,
      productSlug: product.slug,
      productName: product.name,
      variantId: selectedVariant.id,
      variantName: selectedVariant.name,
      promoGroup: product.promoGroup,
      imageUrl: product.images[0]?.url ?? null,
      unitPrice: activePrice,
      quantity: qty,
    });
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1800);
  };

  return (
    <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
      {/* Left: Gallery */}
      <div className="lg:col-span-6">
        <div className="relative overflow-hidden rounded-[1.5rem] border-2 border-ink bg-card shadow-sticker">
          <div className="relative aspect-[4/5] w-full bg-paper-deep">
            {activeImage && (
              <Image
                src={activeImage.url}
                alt={activeImage.alt ?? product.name}
                fill
                priority
                sizes="(min-width: 1024px) 46vw, 96vw"
                className="object-cover"
              />
            )}
          </div>
          {eligiblePromos.length > 0 && (
            <span className="absolute left-4 top-4 -rotate-3 rounded-full border-2 border-ink bg-peel px-3.5 py-1.5 font-display text-xs font-black uppercase tracking-wide text-card shadow-sticker-sm">
              Buy {eligiblePromos[0].buyQuantity} Get {eligiblePromos[0].freeQuantity} Free
            </span>
          )}
          {product.isCustomizable && (
            <span className="label absolute right-4 top-4 rounded-full bg-ink px-3 py-1.5 text-[0.65rem] text-card">
              Customizable
            </span>
          )}
        </div>

        {product.images.length > 1 && (
          <ul className="mt-4 flex gap-3 overflow-x-auto pb-1">
            {product.images.map((img, i) => (
              <li key={img.id}>
                <button
                  type="button"
                  onClick={() => setActiveImgIdx(i)}
                  aria-label={`View image ${i + 1}`}
                  className={cn(
                    "relative block h-20 w-16 overflow-hidden rounded-xl border-2 bg-paper-deep transition-all",
                    i === activeImgIdx ? "border-peel ring-2 ring-peel/30" : "border-ink/40 hover:border-ink",
                  )}
                >
                  <Image src={img.url} alt="" fill sizes="64px" className="object-cover" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Right: Product Info & Controls */}
      <div className="flex flex-col lg:col-span-6">
        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href={`/category/${product.categorySlug}`}
            className="label text-peel hover:underline"
          >
            {product.categoryName}
          </Link>
          <span aria-hidden className="text-ink-mute">·</span>
          {outOfStock ? (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-peel-soft px-2.5 py-0.5 text-xs font-semibold text-peel">
              Out of stock
            </span>
          ) : lowStock ? (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-peel-soft px-2.5 py-0.5 text-xs font-semibold text-peel">
              Only {selectedVariant?.stock} left
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-leaf">
              <PackageCheck className="size-3.5" />
              {selectedVariant?.trackStock ? "In stock" : "Made to order"}
            </span>
          )}
        </div>

        <h1 className="mt-3 text-[clamp(2rem,4.5vw,3.4rem)] font-black leading-[1.02]">
          {product.name}
        </h1>
        {product.tagline && <p className="mt-2.5 text-base font-medium text-ink-soft">{product.tagline}</p>}

        {/* Price block */}
        <div className="mt-6 flex items-baseline gap-3 border-y border-line py-4">
          {formattedPrice ? (
            <>
              <span className="font-mono text-2xl font-bold text-ink md:text-3xl">{formattedPrice}</span>
              {formattedCompare && (
                <span className="font-mono text-base text-ink-mute line-through">{formattedCompare}</span>
              )}
            </>
          ) : (
            <div>
              <span className="font-display text-lg font-extrabold text-ink">Pricing set in Admin</span>
              <p className="mt-0.5 text-xs text-ink-soft">
                Admin configures final prices in the dashboard; you can still preview options and add items to your bag.
              </p>
            </div>
          )}
        </div>

        {/* Option pickers (variants) */}
        {optionGroups.length > 0 && (
          <div className="mt-6 space-y-5">
            {optionGroups.map((group) => (
              <div key={group.name}>
                <div className="mb-2.5 flex items-baseline justify-between">
                  <span className="label text-ink-soft">{group.name}</span>
                  <span className="text-xs font-semibold text-ink">{selectedOptions[group.name]}</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {group.values.map((val) => {
                    const active = selectedOptions[group.name] === val;
                    return (
                      <button
                        key={val}
                        type="button"
                        onClick={() => handleSelectOption(group.name, val)}
                        aria-pressed={active}
                        className={cn(
                          "rounded-full border-2 border-ink px-4 py-2 font-display text-xs font-bold transition-all",
                          active
                            ? "bg-ink text-card shadow-sticker-sm"
                            : "bg-card text-ink hover:bg-paper-deep",
                        )}
                      >
                        {val}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Quantity selector + offer quick-picks */}
        <div className="mt-6">
          <span className="label mb-2.5 block text-ink-soft">Quantity</span>
          <div className="flex flex-wrap items-center gap-3">
            <div className="inline-flex h-12 items-center rounded-full border-2 border-ink bg-card">
              <button
                type="button"
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                disabled={qty <= 1}
                aria-label="Decrease quantity"
                className="grid h-full w-11 place-items-center rounded-l-full hover:bg-paper disabled:opacity-40"
              >
                <Minus className="size-4" />
              </button>
              <span className="min-w-10 text-center font-mono text-sm font-bold">{qty}</span>
              <button
                type="button"
                onClick={() => setQty((q) => Math.min(maxQty, q + 1))}
                disabled={qty >= maxQty}
                aria-label="Increase quantity"
                className="grid h-full w-11 place-items-center rounded-r-full hover:bg-paper disabled:opacity-40"
              >
                <Plus className="size-4" />
              </button>
            </div>

            {eligiblePromos.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {eligiblePromos.map((pr) => (
                  <button
                    key={pr.id}
                    type="button"
                    onClick={() => setQty(Math.min(maxQty, pr.buyQuantity))}
                    className={cn(
                      "rounded-full border px-3 py-1.5 font-mono text-xs font-semibold transition-colors",
                      qty === pr.buyQuantity
                        ? "border-peel bg-peel text-card"
                        : "border-ink/30 bg-card text-ink hover:border-ink",
                    )}
                  >
                    Buy {pr.buyQuantity} (+{pr.freeQuantity} free)
                  </button>
                ))}
              </div>
            )}
          </div>

          {eligiblePromos.length > 0 && (() => {
            const preview = calculateBestFreeUnits(qty, eligiblePromos);
            if (preview.freeUnits <= 0) return null;
            return (
              <p className="mt-3 inline-flex items-center gap-2 rounded-full bg-peel-soft px-3.5 py-1.5 text-xs font-semibold text-peel">
                <Gift className="size-3.5 shrink-0" />
                Buy {qty} → Get <strong>+{preview.freeUnits} FREE</strong> ({qty + preview.freeUnits} total delivered)
              </p>
            );
          })()}
        </div>

        {/* Add to Bag CTA */}
        <div className="mt-7 flex flex-col gap-3 sm:flex-row">
          <Button
            type="button"
            size="lg"
            disabled={outOfStock}
            onClick={handleAddToBag}
            className="flex-1"
          >
            {justAdded ? (
              <>
                <Check className="size-5" strokeWidth={2.5} />
                Added to Bag
              </>
            ) : outOfStock ? (
              "Currently Out of Stock"
            ) : (
              <>
                <ShoppingBag className="size-5" strokeWidth={2.4} />
                Add to Bag
              </>
            )}
          </Button>
        </div>

        {/* Applicable Offers Card */}
        <div className="mt-7 rounded-2xl border-2 border-ink bg-card p-5 shadow-sticker-sm">
          <div className="flex items-center gap-2">
            <Gift className="size-4 text-peel" strokeWidth={2.4} />
            <h2 className="font-display text-sm font-extrabold uppercase tracking-wide">
              {eligiblePromos.length > 0 ? "Applicable Offers" : "Bundle Pricing"}
            </h2>
          </div>

          {eligiblePromos.length > 0 ? (
            <>
              <ul className="mt-3 grid gap-2 sm:grid-cols-3">
                {eligiblePromos.map((pr) => (
                  <li key={pr.id} className="rounded-xl border border-line bg-paper px-3 py-2.5 text-center">
                    <p className="font-display text-sm font-black text-ink">Buy {pr.buyQuantity}</p>
                    <p className="font-display text-xs font-bold text-peel">Get {pr.freeQuantity} Free</p>
                  </li>
                ))}
              </ul>
              <p className="mt-3 text-xs leading-relaxed text-ink-soft">
                Applies strictly to <strong>{product.name}</strong>. Free items always match the same product type and are validated automatically at checkout.
              </p>
            </>
          ) : (
            <p className="mt-2 text-xs leading-relaxed text-ink-soft">
              This item is a value bundle / excluded category and does not combine with Buy 1 Get 1, Buy 10 Get 20, or Buy 20 Get 45 offers.
            </p>
          )}
        </div>

        {/* Description & Custom Note */}
        {product.description && (
          <div className="mt-7 space-y-3">
            <h2 className="label text-ink-soft">Details</h2>
            <p className="text-sm leading-relaxed text-ink-soft md:text-[0.95rem]">{product.description}</p>
          </div>
        )}

        {product.isCustomizable && (
          <div className="mt-6 flex items-start gap-3 rounded-2xl border border-ink/20 bg-paper-deep/70 p-4 text-xs leading-relaxed text-ink-soft">
            <Sparkles className="mt-0.5 size-4 shrink-0 text-peel" />
            <p>
              <strong className="text-ink">How custom printing works:</strong> Place your Cash on Delivery order first, and our team will reach out on WhatsApp to collect and confirm your photo/design before printing.
            </p>
          </div>
        )}

        <div className="mt-6 flex items-center gap-2.5 text-xs font-medium text-ink-soft">
          <Truck className="size-4 text-ink" />
          <span>Cash on Delivery available nationwide · Flat-packed protection</span>
        </div>
      </div>
    </div>
  );
}
