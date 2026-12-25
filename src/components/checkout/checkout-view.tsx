"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, Banknote, Check, Landmark, Loader2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { useForm } from "react-hook-form";
import { useCart } from "@/components/cart/cart-context";
import { BooksNotice, MinimumOrderNotice, SlipsNotice, bankRule, codRule } from "@/components/cart/order-rules";
import { BrandMark } from "@/components/layout/logo";
import { Button, ButtonLink } from "@/components/ui/button";
import { WhatsAppIcon } from "@/components/ui/whatsapp-icon";
import { siteConfig } from "@/config/site";
import {
  checkoutCustomerSchema,
  type CheckoutCustomer,
  type CheckoutCustomerInput,
} from "@/lib/checkout/schema";
import { pixelProducts, trackPixel } from "@/lib/meta-pixel";
import type { PaymentMethod } from "@/lib/promotions/engine";
import { cn, formatPrice } from "@/lib/utils";
import { waLink } from "@/lib/whatsapp";
import { FieldGroup, TextArea, TextField } from "./fields";
import { OrderSummary } from "./order-summary";
import { SavingsBanner } from "./savings-banner";

const FORM_ID = "checkout-form";

export function CheckoutView() {
  const router = useRouter();
  const { items, evaluation, isValidating, validationError, clearCart, revalidate } = useCart();
  const [serverError, setServerError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  /** The new order's page, while we're on our way to it. */
  const [placedUrl, setPlacedUrl] = useState<string | null>(null);
  const [showExtras, setShowExtras] = useState(false);
  const [chosenMethod, setChosenMethod] = useState<PaymentMethod>("cod");

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<CheckoutCustomerInput, unknown, CheckoutCustomer>({
    resolver: zodResolver(checkoutCustomerSchema),
    mode: "onTouched",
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
      hpCheck: "",
    },
  });

  // Next keeps this page in memory after the customer leaves it. Forget the finished order then,
  // or their next checkout would be stuck on "Order placed!".
  useLayoutEffect(() => () => setPlacedUrl(null), []);

  // Tells Meta a checkout was started: once per visit, when the bag has its real prices.
  const checkoutTracked = useRef(false);
  useEffect(() => () => void (checkoutTracked.current = false), []);
  useEffect(() => {
    if (checkoutTracked.current || !evaluation || isValidating || evaluation.hasUnpricedItems) return;
    checkoutTracked.current = true;
    trackPixel(
      "InitiateCheckout",
      pixelProducts(
        evaluation.items.map((i) => ({ id: i.productId, quantity: i.totalQuantity })),
        evaluation.totals.payableSubtotal,
        siteConfig.currency,
      ),
    );
  }, [evaluation, isValidating]);

  if (placedUrl) {
    return (
      <div role="status" className="mx-auto flex max-w-lg flex-col items-center rounded-3xl border-2 border-ink bg-card px-8 py-16 text-center shadow-sticker">
        <span className="studio-pop grid size-16 place-items-center rounded-full bg-leaf text-card">
          <Check className="size-8" strokeWidth={3.5} aria-hidden />
        </span>
        <h1 className="mt-6 text-3xl font-black">Order placed!</h1>
        <p className="mt-3 text-ink-soft">Opening your order…</p>
        <a href={placedUrl} className="mt-5 text-sm font-semibold underline underline-offset-4 hover:text-peel">
          Not opening? Tap here
        </a>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto flex max-w-lg flex-col items-center rounded-3xl border-2 border-ink bg-card px-8 py-16 text-center shadow-sticker">
        <BrandMark variant="stacked" tone="light" alt="STICKSTORE" className="h-24 w-auto" />
        <h1 className="mt-6 text-2xl font-black sm:text-3xl">Your bag is empty.</h1>
        <p className="mt-3 text-sm leading-relaxed text-ink-soft">
          Add posters, keychains, stickers, or coloring books before heading to checkout.
        </p>
        <ButtonLink href="/shop" size="lg" className="mt-7">
          Browse the Shop
        </ButtonLink>
      </div>
    );
  }

  const delivery = evaluation?.delivery;
  const priced = Boolean(evaluation && !evaluation.hasUnpricedItems);
  // Falls back to COD if the store turns bank transfer off while this page is open.
  const method: PaymentMethod = delivery?.bankTransferEnabled ? chosenMethod : "cod";
  const deliveryCharge = delivery ? (method === "bank_transfer" ? delivery.bankTransfer : delivery.cod) : 0;
  const payable = evaluation?.totals.payableSubtotal ?? 0;
  const total = priced ? payable + deliveryCharge : null;
  // The minimum order has its own notice.
  const blockers = evaluation && !evaluation.canCheckout ? evaluation.issues.filter((i) => i.code !== "BELOW_MINIMUM") : [];
  const belowMinimum = (evaluation?.minOrder.missing ?? 0) > 0;
  const canSubmitOrder = Boolean(evaluation?.canCheckout && !isValidating && !submitting);
  const helpHref = waLink(siteConfig.contact.whatsapp, "Hi STICKSTORE! I need help with checkout.");

  const onSubmit = async (customer: CheckoutCustomer) => {
    setServerError(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customer,
          paymentMethod: method,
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
      // Before leaving: the order page's own address is private, so nothing is sent from there.
      trackPixel("Purchase", pixelProducts(data.purchase.items, data.purchase.value, siteConfig.currency), data.orderNumber);
      setPlacedUrl(data.redirectUrl);
      clearCart();
      router.push(data.redirectUrl);
    } catch {
      setServerError("Network error while submitting your order. Please check your connection and try again.");
    } finally {
      setSubmitting(false);
    }
  };

  // Shown in the order summary on desktop and in the bottom bar on phones.
  const alerts = (
    <>
      {(serverError || (validationError && !evaluation)) && (
        <p role="alert" className="rounded-2xl bg-peel-soft p-3.5 text-sm font-medium text-peel-deep">
          {serverError ?? validationError}
        </p>
      )}
      {blockers.length > 0 && (
        <ul role="alert" className="space-y-1 rounded-2xl bg-peel-soft p-3.5 text-sm font-medium text-peel-deep">
          {blockers.slice(0, 4).map((issue, i) => (
            <li key={i}>{issue.message}</li>
          ))}
        </ul>
      )}
    </>
  );
  // On phones these sit in the page, not the bottom bar, so the bar stays small and never covers the form.
  const notices = (
    <>
      <MinimumOrderNotice evaluation={evaluation} className="text-sm" />
      <BooksNotice evaluation={evaluation} className="text-sm" />
      <SlipsNotice evaluation={evaluation} className="text-sm" />
    </>
  );
  const orderButton = (className: string) =>
    belowMinimum ? (
      <ButtonLink href="/shop" size="lg" className={className}>
        Add more items
      </ButtonLink>
    ) : (
      <Button type="submit" form={FORM_ID} size="lg" disabled={!canSubmitOrder} className={className}>
        {submitting ? (
          <>
            <Loader2 className="size-4 animate-spin" aria-hidden />
            Placing order…
          </>
        ) : (
          "Place order"
        )}
      </Button>
    );

  return (
    <div data-checkout>
      <header className="mb-12 sm:mb-14 lg:mb-8">
        <Link href="/cart" className="inline-flex items-center gap-2 text-sm font-semibold text-ink-soft hover:text-peel">
          <ArrowLeft className="size-4" aria-hidden />
          Back to bag
        </Link>
        <h1 className="mt-4 text-[clamp(2.5rem,6vw,4.5rem)] font-black">Almost yours.</h1>
      </header>

      <SavingsBanner evaluation={evaluation} />
      <div className="mt-6 space-y-3 empty:hidden lg:hidden">{notices}</div>

      <div className="mt-8 grid grid-cols-1 gap-8 lg:mt-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,27rem)] lg:items-start xl:gap-12">
        <form
          id={FORM_ID}
          onSubmit={handleSubmit(onSubmit)}
          noValidate
          className="min-w-0 space-y-10"
        >
          <section>
            <h2 className="mb-4 text-xl font-extrabold">Delivery details</h2>
            <FieldGroup>
              <TextField
                id="co-name"
                label="Full name"
                autoComplete="name"
                error={errors.fullName?.message}
                {...register("fullName")}
              />
              <TextField
                id="co-phone"
                label="Phone number"
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                placeholder="0300-1234567"
                error={errors.phone?.message}
                {...register("phone")}
              />
              <TextField
                id="co-city"
                label="City"
                wide
                autoComplete="address-level2"
                error={errors.city?.message}
                {...register("city")}
              />
              <TextArea
                id="co-address"
                label="Complete address"
                wide
                autoComplete="street-address"
                placeholder="House, street, area"
                error={errors.address?.message}
                {...register("address")}
              />
              {showExtras && (
                <>
                  {/* Filling this in is what marks the WhatsApp number as a different one. */}
                  <TextField
                    id="co-whatsapp"
                    label="WhatsApp, if different"
                    type="tel"
                    inputMode="tel"
                    error={errors.whatsapp?.message}
                    {...register("whatsapp", {
                      onChange: (e) => setValue("differentWhatsapp", Boolean(e.target.value.trim())),
                    })}
                  />
                  <TextField
                    id="co-email"
                    label="Email (optional)"
                    type="email"
                    autoComplete="email"
                    error={errors.email?.message}
                    {...register("email")}
                  />
                  <TextField
                    id="co-postal"
                    label="Postal code (optional)"
                    wide
                    inputMode="numeric"
                    autoComplete="postal-code"
                    error={errors.postalCode?.message}
                    {...register("postalCode")}
                  />
                  <TextArea
                    id="co-notes"
                    label="Note (optional)"
                    wide
                    error={errors.notes?.message}
                    {...register("notes")}
                  />
                </>
              )}
            </FieldGroup>
            {/* A trap for bots: people never see or reach this field. */}
            <div aria-hidden className="absolute -left-[10000px] top-auto size-px overflow-hidden">
              <label htmlFor="co-hp-check">Leave this empty</label>
              <input id="co-hp-check" type="text" tabIndex={-1} autoComplete="off" {...register("hpCheck")} />
            </div>
            {!showExtras && (
              <button
                type="button"
                onClick={() => setShowExtras(true)}
                className="mt-1 inline-flex min-h-11 items-center text-left text-sm text-ink-soft underline underline-offset-4 hover:text-peel"
              >
                Add a note, email or different WhatsApp number
              </button>
            )}
          </section>

          <section>
            <h2 className="text-xl font-extrabold">Payment</h2>
            <div
              role="radiogroup"
              aria-label="Payment method"
              className={cn("mt-6 grid grid-cols-1 gap-4", delivery?.bankTransferEnabled && "sm:grid-cols-2")}
            >
              <PaymentOption
                value="cod"
                selected={method}
                onSelect={setChosenMethod}
                icon={<Banknote className="size-5" aria-hidden />}
                title="Cash on Delivery"
                total={priced && delivery ? payable + delivery.cod : null}
                charge={delivery?.cod ?? 0}
                rule={delivery ? codRule(delivery) : ""}
              />
              {delivery?.bankTransferEnabled && (
                <PaymentOption
                  value="bank_transfer"
                  selected={method}
                  onSelect={setChosenMethod}
                  icon={<Landmark className="size-5" aria-hidden />}
                  title="Bank transfer"
                  total={priced ? payable + delivery.bankTransfer : null}
                  charge={delivery.bankTransfer}
                  rule={bankRule(delivery)}
                  saves={priced ? delivery.cod - delivery.bankTransfer : 0}
                />
              )}
            </div>
            <p className="mt-4 text-sm leading-relaxed text-ink-soft">
              {method === "bank_transfer"
                ? "You'll see our account details after placing the order. Send the payment screenshot on WhatsApp and we start printing."
                : delivery && delivery.codAdvance > 0
                  ? `We'll message you on WhatsApp to confirm. ${formatPrice(delivery.codAdvance)} of your total is paid in advance, the rest in cash to the rider.`
                  : "Pay in cash when your parcel arrives."}
            </p>
          </section>
        </form>

        <aside aria-label="Your order" className="min-w-0 lg:sticky lg:top-24">
          <OrderSummary
            method={method}
            items={items}
            evaluation={evaluation}
            isValidating={isValidating}
            deliveryCharge={deliveryCharge}
            total={total}
          >
            <div className="mt-5 hidden space-y-3 lg:block">
              {alerts}
              {notices}
              {orderButton("w-full")}
            </div>
          </OrderSummary>
          <div className="mt-5 space-y-3 px-1 text-sm leading-relaxed text-ink-soft">
            {helpHref && (
              <a
                href={helpHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center gap-2 font-semibold text-ink underline underline-offset-4 hover:text-peel"
              >
                <WhatsAppIcon className="size-5" />
                Need help? Chat with us
              </a>
            )}
            <p>
              We&apos;ll confirm your order on WhatsApp. Your first name and city may appear in our &ldquo;recently
              ordered&rdquo; feed, never your phone number or address.
            </p>
            <p>
              By ordering you agree to our{" "}
              <Link href="/terms" target="_blank" className="font-semibold text-ink underline underline-offset-4 hover:text-peel">terms</Link> and{" "}
              <Link href="/delivery-returns" target="_blank" className="font-semibold text-ink underline underline-offset-4 hover:text-peel">delivery &amp; returns</Link>.
            </p>
          </div>
        </aside>
      </div>

      {/* Phones: total and order button stay in reach */}
      <div className="sticky bottom-3 z-30 mt-8 space-y-3 rounded-3xl border-2 border-ink bg-card p-3 shadow-sticker lg:hidden">
        {alerts}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="shrink-0 pl-2 font-display font-black leading-none tracking-tight">
            {belowMinimum && evaluation ? (
              <span className="mb-1.5 block text-xs font-extrabold text-peel-deep">
                Add {formatPrice(evaluation.minOrder.missing)} more
              </span>
            ) : priced && evaluation && evaluation.totals.grossSubtotal > payable && (
              <span className="mb-1.5 block text-xs font-extrabold text-peel-deep">
                You save {formatPrice(evaluation.totals.grossSubtotal - payable)}
              </span>
            )}
            <span className="block whitespace-nowrap text-2xl">{total !== null ? formatPrice(total) : "…"}</span>
            {priced && (
              <span className="mt-1.5 block text-xs font-semibold text-ink-soft">
                {deliveryCharge === 0 ? "with free delivery" : `with ${formatPrice(deliveryCharge)} delivery`}
              </span>
            )}
          </p>
          {orderButton("shrink-0 grow !px-6 sm:grow-0")}
        </div>
      </div>
    </div>
  );
}

/** One payment choice: a native radio styled as a card, led by what this order costs that way. */
function PaymentOption({
  value,
  selected,
  onSelect,
  icon,
  title,
  total,
  charge,
  rule,
  saves = 0,
}: {
  value: PaymentMethod;
  selected: PaymentMethod;
  onSelect: (value: PaymentMethod) => void;
  icon: ReactNode;
  title: string;
  total: number | null;
  charge: number;
  rule: string;
  /** How much less than Cash on Delivery this order costs. */
  saves?: number;
}) {
  const active = selected === value;
  return (
    <label
      className={cn(
        "relative flex cursor-pointer flex-col rounded-2xl border-2 p-5 transition-[border-color,background-color,box-shadow] duration-200 has-[:focus-visible]:ring-4 has-[:focus-visible]:ring-peel/40",
        active ? "border-ink bg-peel-soft shadow-sticker" : "border-line bg-card hover:border-ink/50",
      )}
    >
      <input type="radio" name="payment-method" value={value} checked={active} onChange={() => onSelect(value)} className="sr-only" />
      {saves > 0 && (
        <span className="absolute -top-3.5 right-4 rotate-2 rounded-full border-2 border-ink bg-sun px-3 py-1 font-display text-xs font-black text-ink">
          Save {formatPrice(saves)}
        </span>
      )}
      <span className="flex items-center gap-2.5 font-display text-base font-extrabold">
        {icon}
        <span className="flex-1">{title}</span>
        <span
          aria-hidden
          className={cn("grid size-6 shrink-0 place-items-center rounded-full border-2", active ? "border-ink bg-ink text-card" : "border-ink/30")}
        >
          {active && <Check className="size-3.5" strokeWidth={3.5} />}
        </span>
      </span>
      {total !== null && (
        <span className="mt-4 font-display text-3xl font-black leading-none tracking-tighter">{formatPrice(total)}</span>
      )}
      {total !== null && (
        <span className={cn("mt-1.5 text-sm font-semibold", charge === 0 ? "text-leaf" : "text-ink-soft")}>
          {charge === 0 ? "Delivery is free" : `Includes ${formatPrice(charge)} delivery`}
        </span>
      )}
      <span className="mt-3 text-sm leading-relaxed text-ink-soft">{rule}</span>
    </label>
  );
}
