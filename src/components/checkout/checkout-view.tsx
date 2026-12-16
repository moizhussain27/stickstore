"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { BagThumb, DesignLines } from "@/components/cart/bag-item-bits";
import { itemPayable } from "@/lib/cart/allocate";
import {
  AlertTriangle,
  ArrowLeft,
  Banknote,
  Gift,
  Loader2,
  MapPin,
  ShieldCheck,
  Sparkles,
  User,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { useCart } from "@/components/cart/cart-context";
import { BrandMark } from "@/components/layout/logo";
import { Button, ButtonLink } from "@/components/ui/button";
import {
  checkoutCustomerSchema,
  type CheckoutCustomer,
  type CheckoutCustomerInput,
} from "@/lib/checkout/schema";
import { formatPrice } from "@/lib/utils";

export function CheckoutView() {
  const router = useRouter();
  const { items, evaluation, isValidating, totalCount, freeCount, clearCart, revalidate } = useCart();
  const [serverError, setServerError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm<CheckoutCustomerInput, unknown, CheckoutCustomer>({
    resolver: zodResolver(checkoutCustomerSchema),
    defaultValues: {
      fullName: "",
      phone: "",
      differentWhatsapp: false,
      whatsapp: "",
      email: "",
      address: "",
      city: "",
      postalCode: "",
      notes: "",
    },
  });

  const differentWhatsapp = useWatch({ control, name: "differentWhatsapp" });

  if (items.length === 0) {
    return (
      <div className="mx-auto flex max-w-lg flex-col items-center rounded-[1.75rem] border-2 border-ink bg-card px-8 py-16 text-center shadow-sticker">
        <BrandMark variant="stacked" tone="light" alt="STICKSTORE" className="h-24 w-auto" />
        <h2 className="mt-6 text-2xl font-black sm:text-3xl">Your bag is empty.</h2>
        <p className="mt-3 text-sm leading-relaxed text-ink-soft">
          Add posters, keychains, stickers, or mix packs before heading to checkout.
        </p>
        <ButtonLink href="/shop" size="lg" className="mt-7">
          Browse the Shop
        </ButtonLink>
      </div>
    );
  }

  const evalByVariant = new Map((evaluation?.items ?? []).map((l) => [l.variantId, l]));
  const freeItems = evaluation?.freeItems ?? [];
  const hasCustomizable = evaluation?.items.some((l) => l.isCustomizable) ?? false;
  const canSubmitOrder = Boolean(evaluation?.canCheckout && !isValidating && !submitting);

  const onSubmit = async (customer: CheckoutCustomer) => {
    setServerError(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customer,
          items: items.map((i) => ({
            variantId: i.variantId,
            quantity: i.quantity,
            ...(i.design ? { design: { lines: i.design.lines, needsArtwork: i.design.needsArtwork, spec: i.design.spec } } : {}),
          })),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setServerError(data.error ?? "Could not place your order. Please try again.");
        if (res.status === 409 || res.status === 422) revalidate();
        return;
      }
      clearCart();
      router.push(data.redirectUrl);
    } catch {
      setServerError("Network error while submitting your order. Please check your connection and try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const fieldClass =
    "mt-1.5 w-full rounded-xl border-2 border-ink bg-paper px-4 py-3 text-sm text-ink placeholder:text-ink-mute focus:bg-card focus:outline-none focus:ring-2 focus:ring-peel";

  return (
    <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
      {/* Left: Customer & COD Form */}
      <form
        onSubmit={handleSubmit(onSubmit)}
        noValidate
        className="space-y-6 lg:col-span-7"
      >
        {/* 1. Customer details */}
        <section className="rounded-3xl border-2 border-ink bg-card p-5 shadow-sticker-sm sm:p-7">
          <div className="mb-5 flex items-center gap-2.5 border-b border-line pb-3.5">
            <span className="grid size-8 place-items-center rounded-lg bg-ink text-card">
              <User className="size-4" />
            </span>
            <h2 className="font-display text-lg font-black uppercase tracking-tight">
              1. Contact Information
            </h2>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="co-name" className="label text-ink-soft">
                Full Name *
              </label>
              <input
                id="co-name"
                type="text"
                autoComplete="name"
                placeholder="e.g. Hamza Tariq"
                {...register("fullName")}
                className={fieldClass}
              />
              {errors.fullName && (
                <p role="alert" className="mt-1.5 text-xs font-medium text-peel">
                  {errors.fullName.message}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="co-phone" className="label text-ink-soft">
                Phone Number *
              </label>
              <input
                id="co-phone"
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                placeholder="0300-1234567"
                {...register("phone")}
                className={fieldClass}
              />
              {errors.phone && (
                <p role="alert" className="mt-1.5 text-xs font-medium text-peel">
                  {errors.phone.message}
                </p>
              )}
            </div>
          </div>

          {/* WhatsApp different toggle */}
          <div className="mt-4">
            <label className="inline-flex cursor-pointer items-center gap-2.5 text-sm font-medium text-ink">
              <input
                type="checkbox"
                {...register("differentWhatsapp")}
                className="size-4 rounded border-2 border-ink accent-peel"
              />
              <span>My WhatsApp number is different from my phone number</span>
            </label>

            {differentWhatsapp && (
              <div className="mt-3 sm:max-w-xs">
                <label htmlFor="co-whatsapp" className="label text-ink-soft">
                  WhatsApp Number *
                </label>
                <input
                  id="co-whatsapp"
                  type="tel"
                  inputMode="tel"
                  placeholder="0300-7654321"
                  {...register("whatsapp")}
                  className={fieldClass}
                />
                {errors.whatsapp && (
                  <p role="alert" className="mt-1.5 text-xs font-medium text-peel">
                    {errors.whatsapp.message}
                  </p>
                )}
              </div>
            )}
          </div>

          <div className="mt-4">
            <label htmlFor="co-email" className="label text-ink-soft">
              Email <span className="text-ink-mute">(Optional)</span>
            </label>
            <input
              id="co-email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              {...register("email")}
              className={fieldClass}
            />
            {errors.email && (
              <p role="alert" className="mt-1.5 text-xs font-medium text-peel">
                {errors.email.message}
              </p>
            )}
          </div>
        </section>

        {/* 2. Delivery address */}
        <section className="rounded-3xl border-2 border-ink bg-card p-5 shadow-sticker-sm sm:p-7">
          <div className="mb-5 flex items-center gap-2.5 border-b border-line pb-3.5">
            <span className="grid size-8 place-items-center rounded-lg bg-ink text-card">
              <MapPin className="size-4" />
            </span>
            <h2 className="font-display text-lg font-black uppercase tracking-tight">
              2. Delivery Address
            </h2>
          </div>

          <div>
            <label htmlFor="co-address" className="label text-ink-soft">
              Complete Address *
            </label>
            <textarea
              id="co-address"
              rows={3}
              autoComplete="street-address"
              placeholder="House / flat number, street, block / sector, nearby landmark"
              {...register("address")}
              className={fieldClass}
            />
            {errors.address && (
              <p role="alert" className="mt-1.5 text-xs font-medium text-peel">
                {errors.address.message}
              </p>
            )}
          </div>

          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="co-city" className="label text-ink-soft">
                City *
              </label>
              <input
                id="co-city"
                type="text"
                autoComplete="address-level2"
                placeholder="e.g. Lahore, Karachi, Islamabad"
                {...register("city")}
                className={fieldClass}
              />
              {errors.city && (
                <p role="alert" className="mt-1.5 text-xs font-medium text-peel">
                  {errors.city.message}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="co-postal" className="label text-ink-soft">
                Postal Code <span className="text-ink-mute">(Optional)</span>
              </label>
              <input
                id="co-postal"
                type="text"
                inputMode="numeric"
                autoComplete="postal-code"
                placeholder="e.g. 54000"
                {...register("postalCode")}
                className={fieldClass}
              />
            </div>
          </div>

          <div className="mt-4">
            <label htmlFor="co-notes" className="label text-ink-soft">
              Order Notes <span className="text-ink-mute">(Optional)</span>
            </label>
            <textarea
              id="co-notes"
              rows={2}
              placeholder="Delivery instructions, gift notes, or custom poster notes..."
              {...register("notes")}
              className={fieldClass}
            />
          </div>
        </section>

        {/* 3. Payment Method (COD) */}
        <section className="rounded-3xl border-2 border-ink bg-card p-5 shadow-sticker-sm sm:p-7">
          <div className="mb-4 flex items-center gap-2.5 border-b border-line pb-3.5">
            <span className="grid size-8 place-items-center rounded-lg bg-peel text-card">
              <Banknote className="size-4" />
            </span>
            <h2 className="font-display text-lg font-black uppercase tracking-tight">
              3. Payment Method
            </h2>
          </div>

          <div className="flex items-start gap-3.5 rounded-2xl border-2 border-ink bg-paper p-4">
            <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full border-2 border-ink bg-peel">
              <span className="size-2 rounded-full bg-card" />
            </span>
            <div>
              <p className="font-display text-sm font-black uppercase tracking-tight">
                Cash on Delivery (COD)
              </p>
              <p className="mt-1 text-xs leading-relaxed text-ink-soft">
                Pay in cash right at your doorstep when your STICKSTORE parcel arrives. No advance card payment required.
              </p>
            </div>
          </div>
        </section>

        {/* Server or validation errors */}
        {serverError && (
          <div
            role="alert"
            className="flex items-start gap-3 rounded-2xl border-2 border-peel bg-peel-soft p-4 text-sm font-medium text-peel"
          >
            <AlertTriangle className="mt-0.5 size-5 shrink-0" />
            <p>{serverError}</p>
          </div>
        )}

        {evaluation && !evaluation.canCheckout && evaluation.issues.length > 0 && (
          <div className="rounded-2xl border-2 border-ink bg-peel-soft p-4 text-xs leading-relaxed text-peel">
            <p className="font-display font-black uppercase tracking-wide">Checkout currently blocked</p>
            <ul className="mt-1.5 list-disc space-y-1 pl-4">
              {evaluation.issues.slice(0, 4).map((iss, i) => (
                <li key={i}>{iss.message}</li>
              ))}
            </ul>
          </div>
        )}

        <div className="flex flex-col-reverse items-stretch justify-between gap-4 sm:flex-row sm:items-center">
          <Link
            href="/cart"
            className="inline-flex items-center justify-center gap-2 font-display text-sm font-bold text-ink underline decoration-2 underline-offset-4 hover:text-peel sm:justify-start"
          >
            <ArrowLeft className="size-4" />
            Back to Bag
          </Link>

          <Button
            type="submit"
            size="lg"
            disabled={!canSubmitOrder}
            className="w-full sm:w-auto"
          >
            {submitting ? (
              <>
                <Loader2 className="size-4 animate-spin" />
                Placing Order…
              </>
            ) : (
              <>
                Place COD Order
                {evaluation && !evaluation.hasUnpricedItems
                  ? ` · ${formatPrice(evaluation.totals.finalTotal)}`
                  : ""}
              </>
            )}
          </Button>
        </div>
        <p className="mt-4 text-xs leading-relaxed text-ink-mute">
          We&apos;ll send your order confirmation on WhatsApp. Your first name and city may appear in our &ldquo;recently
          ordered&rdquo; feed — never your phone number or address.
        </p>
      </form>

      {/* Right: Sticky Server-Validated Order Summary */}
      <aside className="lg:sticky lg:top-24 lg:col-span-5">
        <div className="rounded-3xl border-2 border-ink bg-card p-6 shadow-sticker">
          <div className="flex items-center justify-between border-b border-line pb-4">
            <h2 className="font-display text-lg font-black uppercase tracking-tight">
              Order Summary
            </h2>
            <Link
              href="/cart"
              className="font-display text-xs font-bold text-peel underline underline-offset-4"
            >
              Edit bag
            </Link>
          </div>

          {/* Purchased items */}
          <ul className="mt-4 divide-y divide-line">
            {items.map((item) => {
              const line = evalByVariant.get(item.variantId);
              const payable = line ? itemPayable(item, items, line) : null;
              return (
                <li key={item.key} className="flex items-center gap-3 py-3 first:pt-0">
                  <div className="relative h-14 w-12 shrink-0 overflow-hidden rounded-lg border border-ink bg-paper-deep">
                    <BagThumb item={item} sizes="48px" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-display text-sm font-extrabold">{item.productName}</p>
                    <p className="truncate text-xs text-ink-soft">
                      {item.variantName} · Qty {item.quantity}
                    </p>
                    <DesignLines item={item} max={2} />
                  </div>
                  <p className="shrink-0 font-mono text-xs font-bold">
                    {payable !== null ? formatPrice(payable) : "TBD"}
                  </p>
                </li>
              );
            })}
          </ul>

          {/* Clearly shown FREE bonus items */}
          {freeItems.length > 0 && (
            <div className="mt-4 rounded-2xl border-2 border-ink bg-ink p-4 text-card">
              <p className="label mb-2.5 flex items-center gap-1.5 text-peel">
                <Gift className="size-3.5" />
                Free Offer Items ({freeCount})
              </p>
              <ul className="space-y-2">
                {freeItems.map((free) => (
                  <li key={free.key} className="flex items-center justify-between gap-2 text-xs">
                    <div className="min-w-0">
                      <span className="mr-1.5 inline-block rounded bg-peel px-1.5 py-0.5 font-display text-[0.6rem] font-black uppercase text-card">
                        FREE ×{free.quantity}
                      </span>
                      <span className="font-semibold">{free.productName}</span>
                      <span className="block truncate text-[0.7rem] text-card/65">
                        {free.variantName} · {free.summaryLabel}
                      </span>
                    </div>
                    <span className="shrink-0 font-mono font-bold text-peel">FREE</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Totals */}
          <dl className="mt-5 space-y-2.5 border-t border-line pt-4 text-sm">
            <div className="flex justify-between text-ink-soft">
              <dt>
                Items delivered ({evaluation?.totals.paidItemCount ?? totalCount} paid + {freeCount} free)
              </dt>
              <dd className="font-mono font-semibold text-ink">
                {evaluation?.totals.totalItemCount ?? totalCount}
              </dd>
            </div>
            <div className="flex justify-between text-ink-soft">
              <dt>Subtotal (incl. free value)</dt>
              <dd className="font-mono font-semibold text-ink">
                {evaluation && !evaluation.hasUnpricedItems
                  ? formatPrice(evaluation.totals.grossSubtotal)
                  : "Price TBD"}
              </dd>
            </div>
            {evaluation && evaluation.totals.freeItemCount > 0 && (
              <div className="flex justify-between font-medium text-peel">
                <dt>Offer discount</dt>
                <dd className="font-mono font-bold">
                  {evaluation.hasUnpricedItems
                    ? `${evaluation.totals.freeItemCount} free`
                    : `-${formatPrice(evaluation.totals.discountTotal)}`}
                </dd>
              </div>
            )}
            <div className="flex justify-between text-ink-soft">
              <dt>Delivery (COD)</dt>
              <dd className="font-mono font-semibold text-ink">
                {evaluation && !evaluation.hasUnpricedItems
                  ? evaluation.totals.shippingTotal === 0
                    ? "Free"
                    : formatPrice(evaluation.totals.shippingTotal)
                  : "TBD"}
              </dd>
            </div>
            <div className="flex items-baseline justify-between border-t-2 border-ink pt-3.5">
              <dt className="font-display text-base font-black uppercase">Payable on Delivery</dt>
              <dd className="flex items-center gap-2 font-mono text-xl font-bold text-ink">
                {isValidating && <Loader2 className="size-4 animate-spin text-peel" />}
                {evaluation && !evaluation.hasUnpricedItems
                  ? formatPrice(evaluation.totals.finalTotal)
                  : "Set in Admin"}
              </dd>
            </div>
          </dl>

          {hasCustomizable && (
            <div className="mt-5 flex items-start gap-2.5 rounded-2xl border border-ink/20 bg-paper-deep/75 p-3.5 text-xs leading-relaxed text-ink-soft">
              <Sparkles className="mt-0.5 size-4 shrink-0 text-peel" />
              <p>
                <strong className="text-ink">Custom print included:</strong> We&apos;ll message your WhatsApp number right after confirmation to collect your photo or design.
              </p>
            </div>
          )}

          <p className="mt-4 flex items-center gap-2 text-xs text-ink-mute">
            <ShieldCheck className="size-4 shrink-0 text-leaf" />
            All prices and free offer quantities are re-verified on the server when you place your order.
          </p>
        </div>
      </aside>
    </div>
  );
}
