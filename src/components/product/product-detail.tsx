"use client";

import { Check, Gift, Minus, PackageCheck, Plus, ShoppingBag, Sparkles, Zap } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useRef, useState } from "react";
import { useCart } from "@/components/cart/cart-context";
import { DeliveryRulesList, type DeliveryRules } from "@/components/cart/order-rules";
import { Button } from "@/components/ui/button";
import { PRINT_SIZES, isSizeOption } from "@/lib/catalog/sizes";
import { PRINT_SHAPES } from "@/lib/studio/config";
import { SLIP_GROUP, SLIP_SET, SLIP_SET_PRICE, offerGroupFor, offerGroupLabel, offerLabelForCount, splitMixAndMatch, variantImage, variantSize } from "@/lib/promotions/engine";
import { useHydrated } from "@/lib/use-hydrated";
import { cn, formatPrice, oldPrice } from "@/lib/utils";
import type { Product, Promotion } from "@/types/catalog";
import { LazyVideo } from "@/components/ui/lazy-video";
import { productExtras, SIZE_CHART } from "@/config/product-extras";
import { LiveViewers } from "./live-viewers";

const STUDIO_SLUGS = new Set(Object.keys(PRINT_SHAPES));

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
  deliveryRules,
  minOrderTotal,
}: {
  product: Product;
  promotions: Promotion[];
  deliveryRules: DeliveryRules;
  minOrderTotal: number;
}) {
  const { addItem, items: bagItems, closeDrawer } = useCart();
  const router = useRouter();
  const zoomRef = useRef<HTMLDivElement>(null);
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
  const was = oldPrice(product, activePrice);
  const outOfStock = Boolean(selectedVariant?.trackStock && (selectedVariant.stock ?? 0) <= 0);
  const lowStock = Boolean(
    selectedVariant?.trackStock && selectedVariant.stock > 0 && selectedVariant.stock <= 10,
  );
  const maxQty = selectedVariant?.trackStock ? Math.max(1, selectedVariant.stock) : 99;
  // Switching to a size with less stock never leaves the quantity above what's available.
  const quantity = Math.min(qty, maxQty);
  const selectedSize = variantSize(selectedVariant?.options);

  const eligiblePromos = useMemo(
    () =>
      promotions
        .filter((p) => p.productIds.includes(product.id))
        .sort((a, b) => a.buyQuantity - b.buyQuantity),
    [promotions, product.id],
  );

  const extras = productExtras[product.categorySlug] ?? {};
  const photos: { id: string; url: string; alt: string | null }[] = product.images;
  const before = (extras.sizeChart ?? 0) - 1;
  const gallery = extras.sizeChart ? [...photos.slice(0, before), SIZE_CHART, ...photos.slice(before)] : photos;
  const activeImage = gallery[activeImgIdx] ?? gallery[0];
  const showingChart = activeImage?.id === SIZE_CHART.id;

  const handleSelectOption = (groupName: string, value: string) => {
    const next = { ...selectedOptions, [groupName]: value };
    setSelectedOptions(next);
    // "With chain" / "Without chain" each have their own photo: show the one just chosen.
    const photo = gallery.findIndex((i) => i.id === variantImage(product, next)?.id);
    if (photo >= 0 && variantImage(product, next)?.id !== variantImage(product, selectedOptions)?.id) setActiveImgIdx(photo);
  };

  const addSelectionToBag = () => {
    if (!selectedVariant || outOfStock) return false;
    addItem({
      productId: product.id,
      productSlug: product.slug,
      productName: product.name,
      variantId: selectedVariant.id,
      variantName: selectedVariant.name,
      promoGroup: offerGroupFor(product.promoGroup, selectedVariant.options),
      imageUrl: variantImage(product, selectedVariant.options)?.url ?? null,
      unitPrice: activePrice,
      quantity,
    });
    return true;
  };

  const handleAddToBag = () => {
    if (!addSelectionToBag()) return;
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1800);
  };

  /** Buy Now: same bag line as Add to Bag, then straight to checkout. */
  const handleBuyNow = () => {
    if (!addSelectionToBag()) return;
    closeDrawer();
    router.push("/checkout");
  };

  /** Magnifier: zoom toward the cursor (mouse only; CSS limits the zoom to hover-capable devices). */
  const onZoomMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse" || !zoomRef.current) return;
    const r = zoomRef.current.getBoundingClientRect();
    zoomRef.current.style.setProperty("--zx", `${((e.clientX - r.left) / r.width) * 100}%`);
    zoomRef.current.style.setProperty("--zy", `${((e.clientY - r.top) / r.height) * 100}%`);
  };

  // Mix & match preview: counts this selection plus same-type, same-size items already in the bag.
  const offerGroup = offerGroupFor(product.promoGroup, selectedVariant?.options);
  const offerLabel = offerGroupLabel(offerGroup, "items");
  const hydrated = useHydrated();
  const inBag = hydrated && offerGroup ? bagItems.filter((i) => i.promoGroup === offerGroup).reduce((s, i) => s + i.quantity, 0) : 0;
  const offerActive = Boolean(product.promoGroup && eligiblePromos.length > 0);

  return (
    <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
      {/* Left: Gallery */}
      <div className="lg:col-span-6">
        <div className="relative overflow-hidden rounded-[1.5rem] border-2 border-ink bg-card shadow-sticker">
          <div
            ref={zoomRef}
            onPointerMove={onZoomMove}
            className="group/zoom relative aspect-[4/5] w-full overflow-hidden bg-paper-deep [@media(hover:hover)]:cursor-zoom-in"
          >
            {/* Phones ask for the 750px picture: sharp at 2x, and the same file the shop grid already loaded, so it shows at once. */}
            {activeImage && (
              <Image
                src={activeImage.url}
                alt={activeImage.alt ?? product.name}
                fill
                priority
                sizes="(min-width: 1024px) 46vw, 56vw"
                className="object-cover transition-transform duration-300 ease-out [transform-origin:var(--zx,50%)_var(--zy,50%)] motion-reduce:transition-none [@media(hover:hover)]:group-hover/zoom:scale-[2.2]"
              />
            )}
          </div>
          {eligiblePromos.length > 0 && !showingChart && (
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

        {gallery.length > 1 && (
          <ul className="mt-4 flex gap-3 overflow-x-auto pb-1">
            {gallery.map((img, i) => (
              <li key={img.id}>
                <button
                  type="button"
                  onClick={() => setActiveImgIdx(i)}
                  aria-label={img.id === SIZE_CHART.id ? "View size chart" : `View image ${i + 1}`}
                  aria-pressed={i === activeImgIdx}
                  className={cn(
                    "relative block h-20 w-16 overflow-hidden rounded-xl border-2 bg-paper-deep transition-all",
                    i === activeImgIdx ? "border-peel ring-2 ring-peel/30" : "border-ink/40 hover:border-ink",
                  )}
                >
                  <Image src={img.url} alt="" fill sizes="(min-width: 1024px) 384px, 250px" className="object-cover" />
                </button>
              </li>
            ))}
          </ul>
        )}

        {extras.video && (
          <LazyVideo name={extras.video.name} label={extras.video.label} width={720} height={900} className="mt-6 aspect-[4/5] rounded-3xl max-lg:hidden" />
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
          <LiveViewers productId={product.id} />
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
              {was !== null && activePrice !== null && (
                <>
                  <s className="font-mono text-base text-ink-mute md:text-lg">
                    <span className="sr-only">Old price </span>
                    {formatPrice(was)}
                  </s>
                  <span className="self-center rounded-full bg-peel-soft px-2.5 py-1 font-display text-xs font-extrabold text-peel">
                    Save {Math.round((1 - activePrice / was) * 100)}%
                  </span>
                </>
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
            {optionGroups.map((group) =>
              isSizeOption(group.name) ? (
                <SizeSelector
                  key={group.name}
                  name={group.name}
                  values={group.values}
                  selected={selectedOptions[group.name]}
                  onSelect={(val) => handleSelectOption(group.name, val)}
                  priceFor={(val) => {
                    const v = product.variants.find((x) => x.options[group.name] === val);
                    return v ? (v.price ?? product.basePrice) : null;
                  }}
                />
              ) : (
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
              ),
            )}
          </div>
        )}

        {extras.size && (
          <p className="mt-4 text-sm text-ink-soft">
            <strong className="text-ink">Size:</strong> {extras.size}
          </p>
        )}

        {extras.freeTape && (
          <p className="mt-4 flex items-center gap-3 rounded-2xl bg-sun px-4 py-3 text-ink">
            <Gift className="size-5 shrink-0" aria-hidden />
            <span className="text-sm">
              <strong className="font-display font-black">Free double-sided tape</strong> with every poster, ready to stick on your wall.
            </span>
          </p>
        )}

        {product.promoGroup === SLIP_GROUP && (
          <p className="mt-4 rounded-2xl bg-sun px-4 py-3 text-sm text-ink" aria-live="polite">
            <strong className="font-display font-black">
              Any {SLIP_SET} sheets for {formatPrice(SLIP_SET * SLIP_SET_PRICE)}.
            </strong>{" "}
            {inBag + quantity >= SLIP_SET
              ? `With ${inBag + quantity} sheets you pay ${formatPrice(SLIP_SET_PRICE)} each.`
              : `Mix any designs. ${SLIP_SET - inBag - quantity} more to go.`}
          </p>
        )}

        {/* Quantity selector + live offer confirmation */}
        <div className="mt-6">
          <span className="label mb-2.5 block text-ink-soft">Quantity</span>
          <div className="flex flex-wrap items-center gap-3">
            <div className="inline-flex h-12 items-center rounded-full border-2 border-ink bg-card">
              <button
                type="button"
                onClick={() => setQty(Math.max(1, quantity - 1))}
                disabled={quantity <= 1}
                aria-label="Decrease quantity"
                className="grid h-full w-11 place-items-center rounded-l-full hover:bg-paper disabled:opacity-40"
              >
                <Minus className="size-4" />
              </button>
              <span className="min-w-10 text-center font-mono text-sm font-bold">{quantity}</span>
              <button
                type="button"
                onClick={() => setQty(Math.min(maxQty, quantity + 1))}
                disabled={quantity >= maxQty}
                aria-label="Increase quantity"
                className="grid h-full w-11 place-items-center rounded-r-full hover:bg-paper disabled:opacity-40"
              >
                <Plus className="size-4" />
              </button>
            </div>
          </div>

          {/* Same mix & match calculation the cart uses (per type and size). */}
          <div aria-live="polite" className={offerActive ? "min-h-[2.4rem]" : undefined}>
            {offerActive && (() => {
              const total = inBag + quantity;
              const split = splitMixAndMatch(total, eligiblePromos);
              let addForFree = 0;
              if (split.free === 0) {
                while (addForFree < 50 && splitMixAndMatch(total + addForFree + 1, eligiblePromos).free === 0) addForFree++;
                addForFree += 1;
              }
              return (
                <p className="mt-3 inline-flex flex-wrap items-center gap-x-2 gap-y-0.5 rounded-full bg-peel-soft px-3.5 py-1.5 text-xs font-semibold text-peel">
                  <Gift className="size-3.5 shrink-0" aria-hidden />
                  {selectedSize && <span className="font-display font-black">{selectedSize} ·</span>}
                  {split.free > 0 ? (
                    <span>
                      {total} {offerLabel} → pay for {split.paid}, <strong>{split.free} FREE</strong>
                      {inBag > 0 && <span className="font-medium"> (incl. {inBag} in your bag)</span>}
                    </span>
                  ) : (
                    <span>
                      Add {addForFree} more {offerLabelForCount(offerLabel, addForFree)} — {product.isCustomizable ? "a different photo" : "any design"} — and {addForFree === 1 ? "it's" : "they're"}{" "}
                      <strong>FREE</strong>
                    </span>
                  )}
                </p>
              );
            })()}
          </div>
        </div>

        {/* Add to Bag CTA */}
        <div className="mt-7 flex flex-col gap-3 sm:flex-row">
          <Button
            type="button"
            size="lg"
            disabled={outOfStock}
            onClick={handleAddToBag}
            className="sm:flex-1"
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
          {!outOfStock && (
            <Button type="button" size="lg" variant="ink" onClick={handleBuyNow} className="sm:flex-1">
              <Zap className="size-5" strokeWidth={2.4} aria-hidden />
              Buy Now
            </Button>
          )}
        </div>

        {product.isCustomizable && STUDIO_SLUGS.has(product.slug) && (
          <Link
            href={`/customized?product=${product.slug}`}
            className="group mt-3 flex items-center justify-between gap-3 rounded-2xl bg-ink px-5 py-4 text-card transition-transform hover:-translate-y-0.5"
          >
            <span>
              <span className="block font-display text-sm font-extrabold">Customize it yourself</span>
              <span className="block text-xs text-card/60">Add your photo or text and see it live in 3D</span>
            </span>
            <Sparkles className="size-5 shrink-0 text-peel transition-transform group-hover:rotate-12" aria-hidden />
          </Link>
        )}

        {/* Applicable Offers Card. Name slips have their own offer line above. */}
        {product.promoGroup !== SLIP_GROUP && (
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
                  <strong>Mix &amp; match</strong> any {offerLabel} — pick different designs and the cheapest ones are free. Free
                  items always match the same product type{selectedSize ? " and size" : ""} and are validated automatically at checkout.
                </p>
              </>
            ) : (
              <p className="mt-2 text-xs leading-relaxed text-ink-soft">
                This item is a value bundle / excluded category and does not combine with Buy 1 Get 1, Buy 10 Get 20, or Buy 20 Get 45 offers.
              </p>
            )}
          </div>
        )}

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
              <strong className="text-ink">How custom printing works:</strong> Place your order first, and our team will reach out on WhatsApp to collect and confirm your photo/design before printing.
            </p>
          </div>
        )}

        <div className="mt-6">
          <DeliveryRulesList rules={deliveryRules} />
          {minOrderTotal > 0 && (
            <p className="mt-2 flex items-start gap-2.5 text-xs leading-relaxed text-ink-soft">
              <ShoppingBag className="mt-0.5 size-4 shrink-0 text-ink" aria-hidden />
              <span>
                <strong className="text-ink">Minimum order:</strong> {formatPrice(minOrderTotal)}
              </span>
            </p>
          )}
        </div>

        {extras.video && (
          <LazyVideo name={extras.video.name} label={extras.video.label} width={720} height={900} className="mt-8 aspect-[4/5] rounded-3xl lg:hidden" />
        )}
      </div>
    </div>
  );
}

/**
 * Premium print-size picker (A4 / A5 …). Native radio inputs, so arrow keys and screen
 * readers work out of the box; dimensions sit under each size label.
 */
function SizeSelector({
  name,
  values,
  selected,
  onSelect,
  priceFor,
}: {
  name: string;
  values: string[];
  selected: string | undefined;
  onSelect: (value: string) => void;
  priceFor: (value: string) => number | null;
}) {
  const prices = values.map(priceFor);
  const showPrices = new Set(prices.map(String)).size > 1;

  return (
    <fieldset>
      <legend className="label mb-2.5 text-ink-soft">{name}</legend>
      <div className="grid max-w-md grid-cols-2 gap-2.5">
        {values.map((val, i) => {
          const active = selected === val;
          const dims = PRINT_SIZES[val.toUpperCase()];
          const price = formatPrice(prices[i]);
          return (
            <label
              key={val}
              className={cn(
                "group/size relative flex cursor-pointer flex-col rounded-2xl border-2 px-4 py-3 transition-[border-color,background-color,box-shadow] duration-200",
                "has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-peel",
                active ? "border-ink bg-card shadow-sticker-sm" : "border-line bg-card/50 hover:border-ink/40 hover:bg-card",
              )}
            >
              <input
                type="radio"
                name={`option-${name}`}
                value={val}
                checked={active}
                onChange={() => onSelect(val)}
                className="sr-only"
              />
              <span className="flex items-start justify-between gap-2">
                <span className="font-display text-lg font-black leading-none tracking-[-0.02em]">{val}</span>
                <span
                  aria-hidden
                  className={cn(
                    "grid size-5 place-items-center rounded-full border-2 transition-colors",
                    active ? "border-peel bg-peel text-card" : "border-line text-transparent group-hover/size:border-ink/40",
                  )}
                >
                  <Check className="size-3" strokeWidth={3.5} />
                </span>
              </span>
              {dims && <span className="mt-1.5 font-mono text-[0.72rem] text-ink-soft">{dims.inches}</span>}
              {showPrices && price && <span className="mt-1 text-xs font-semibold text-ink">{price}</span>}
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
