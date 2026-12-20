import {
  Banknote,
  CheckCircle2,
  Gift,
  Landmark,
  Lock,
  MapPin,
  MessageCircle,
  Package,
  Sparkles,
} from "lucide-react";
import type { Metadata } from "next";
import { Suspense } from "react";
import { TrackPurchase } from "@/components/analytics/pixel-events";
import { BrandMark } from "@/components/layout/logo";
import { ButtonLink } from "@/components/ui/button";
import { siteConfig } from "@/config/site";
import { getStoreSettings } from "@/lib/catalog/queries";
import { verifyOrderToken } from "@/lib/checkout/token";
import { paymentLabel } from "@/lib/payment";
import { createAdminClient } from "@/lib/supabase/admin";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { formatPrice } from "@/lib/utils";
import { waLink } from "@/lib/whatsapp";
import { WhatsAppIcon } from "@/components/ui/whatsapp-icon";

export const metadata: Metadata = {
  title: "Order Confirmation",
  description: "Your STICKSTORE order confirmation.",
  robots: { index: false, follow: false },
};

type OrderItemRow = {
  id: string;
  product_id: string | null;
  product_name: string;
  variant_name: string | null;
  unit_price: number;
  quantity: number;
  free_quantity: number;
  line_total: number;
  customization: Record<string, unknown> | null;
};

type OrderRow = {
  id: string;
  order_number: string;
  status: string;
  payment_method: string;
  customer_name: string;
  phone: string;
  whatsapp: string | null;
  email: string | null;
  address: string;
  city: string;
  postal_code: string | null;
  notes: string | null;
  subtotal: number;
  discount_total: number;
  shipping_total: number;
  total: number;
  created_at: string;
  order_items: OrderItemRow[];
};

async function OrderReceipt({
  paramsPromise,
  searchParamsPromise,
}: {
  paramsPromise: Promise<{ orderNumber: string }>;
  searchParamsPromise: Promise<{ t?: string }>;
}) {
  const [{ orderNumber: rawOrderNumber }, { t }] = await Promise.all([
    paramsPromise,
    searchParamsPromise,
  ]);
  const orderNumber = decodeURIComponent(rawOrderNumber);

  const canRead =
    isSupabaseConfigured &&
    Boolean(process.env.SUPABASE_SERVICE_ROLE_KEY) &&
    verifyOrderToken(orderNumber, t);

  let order: OrderRow | null = null;
  if (canRead) {
    const admin = createAdminClient();
    const { data } = await admin
      .from("orders")
      .select(
        `id, order_number, status, payment_method, customer_name, phone, whatsapp, email,
         address, city, postal_code, notes, subtotal, discount_total, shipping_total, total, created_at,
         order_items ( id, product_id, product_name, variant_name, unit_price, quantity, free_quantity, line_total, customization )`,
      )
      .eq("order_number", orderNumber)
      .maybeSingle();
    order = (data as OrderRow | null) ?? null;
  }

  if (!order) {
    return (
      <div className="mx-auto max-w-xl rounded-[1.75rem] border-2 border-ink bg-card p-8 text-center shadow-sticker sm:p-10">
        <BrandMark variant="stacked" tone="light" alt="STICKSTORE" className="mx-auto h-24 w-auto" />
        <div className="mx-auto mt-6 inline-flex items-center gap-2 rounded-full border-2 border-ink bg-paper px-4 py-1.5 text-xs font-semibold text-ink-soft">
          <Lock className="size-3.5 text-peel" />
          Protected Order Receipt
        </div>
        <h1 className="mt-4 text-2xl font-black sm:text-3xl">Order #{orderNumber}</h1>
        <p className="mt-3 text-sm leading-relaxed text-ink-soft">
          For customer privacy, full order details are only shown via the secure confirmation link generated at checkout. If you need an update on your order, reach out to our team with your order number.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <ButtonLink href="/contact" size="md">
            Contact Support
          </ButtonLink>
          <ButtonLink href="/shop" size="md" variant="outline">
            Continue Shopping
          </ButtonLink>
        </div>
      </div>
    );
  }

  const freeRows = order.order_items.filter((i) => i.free_quantity > 0);
  const totalPaidQty = order.order_items.reduce((s, i) => s + (i.quantity - i.free_quantity), 0);
  const totalFreeQty = order.order_items.reduce((s, i) => s + i.free_quantity, 0);
  const isBank = order.payment_method === "bank_transfer";
  const bank = isBank ? (await getStoreSettings()).bank : null;
  const hasCustom = order.order_items.some((i) => Boolean(i.customization));
  const waHref = waLink(siteConfig.contact.whatsapp, `Hi STICKSTORE! Sending custom artwork for order ${order.order_number}.`);
  // One-tap confirmation to the store on WhatsApp.
  const confirmHref = waLink(
    siteConfig.contact.whatsapp,
    isBank
      ? `Hi STICKSTORE! Here is my bank transfer screenshot for order ${order.order_number} (${formatPrice(Number(order.total))}).`
      : `Hi STICKSTORE! I just placed order ${order.order_number} (${formatPrice(order.total)}, Cash on Delivery). Please confirm it.`,
  );

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <TrackPurchase
        orderNumber={order.order_number}
        value={Number(order.total)}
        contentIds={[...new Set(order.order_items.map((i) => i.product_id).filter((id): id is string => Boolean(id)))]}
        numItems={order.order_items.reduce((n, i) => n + i.quantity, 0)}
      />
      {/* Top confirmation banner */}
      <div className="rounded-[1.75rem] border-2 border-ink bg-card p-6 shadow-sticker sm:p-8">
        <div className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-leaf/15 px-3.5 py-1 text-xs font-bold text-leaf">
              <CheckCircle2 className="size-4" />
              {isBank ? "Order received" : "Order Confirmed"}
            </div>
            <h1 className="mt-3 text-[clamp(1.9rem,4.5vw,3rem)] font-black">
              Thank you, {order.customer_name.split(" ")[0]}!
            </h1>
            <p className="mt-2 text-sm text-ink-soft">
              Order <span className="font-mono font-bold text-ink">{order.order_number}</span> {isBank ? "is waiting for your bank transfer." : "has been placed with Cash on Delivery."}
            </p>
          </div>
          <BrandMark variant="stacked" tone="light" alt="STICKSTORE" className="h-20 w-auto shrink-0" />
        </div>

        {isBank && (
          <div className="mt-6 rounded-2xl border-2 border-ink bg-paper p-4 sm:p-5">
            <p className="flex items-center gap-2 font-display text-sm font-black">
              <Landmark className="size-4 text-peel" aria-hidden />
              Transfer {formatPrice(Number(order.total))} to this account
            </p>
            {bank ? (
              <dl className="mt-3 grid gap-x-6 gap-y-1 text-sm sm:grid-cols-[auto_1fr] sm:gap-y-2">
                <dt className="text-ink-soft">Bank</dt>
                <dd className="mb-2 font-semibold sm:mb-0">{bank.bankName}</dd>
                <dt className="text-ink-soft">Account title</dt>
                <dd className="mb-2 font-semibold sm:mb-0">{bank.accountTitle}</dd>
                <dt className="text-ink-soft">Account number</dt>
                <dd className="mb-2 select-all break-all font-mono font-bold sm:mb-0">{bank.accountNumber}</dd>
                <dt className="text-ink-soft">Reference</dt>
                <dd className="select-all font-mono font-bold">{order.order_number}</dd>
              </dl>
            ) : (
              <p className="mt-2 text-sm text-ink-soft">Message us on WhatsApp and we&apos;ll send you the account details.</p>
            )}
            <p className="mt-3 text-xs leading-relaxed text-ink-soft">
              Then send us the payment screenshot on WhatsApp. We start printing once we&apos;ve received the transfer.
            </p>
          </div>
        )}

        {(isBank || !hasCustom) && confirmHref && (
          <a
            href={confirmHref}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-6 inline-flex items-center gap-2 rounded-full border-2 border-ink bg-[#25D366] px-5 py-2.5 font-display text-sm font-bold text-ink shadow-sticker-sm transition-transform hover:-translate-y-0.5"
          >
            <WhatsAppIcon className="size-5" />
            {isBank ? "Send payment screenshot" : "Confirm on WhatsApp"}
          </a>
        )}

        {hasCustom && (
          <div className="mt-6 flex flex-col items-start justify-between gap-4 rounded-2xl border-2 border-ink bg-peel-soft p-4 sm:flex-row sm:items-center">
            <div className="flex items-start gap-3">
              <Sparkles className="mt-0.5 size-5 shrink-0 text-peel" />
              <div className="text-xs leading-relaxed text-ink">
                <p className="font-display text-sm font-black">Next step for your custom print</p>
                <p className="mt-0.5 text-ink-soft">
                  Our team will message you on{" "}
                  <strong className="text-ink">{order.whatsapp || order.phone}</strong> to confirm your custom artwork before printing.
                </p>
              </div>
            </div>
            {waHref && (
              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex shrink-0 items-center gap-2 rounded-full border-2 border-ink bg-peel px-4 py-2 font-display text-xs font-bold text-card shadow-sticker-sm hover:bg-peel-deep"
              >
                <MessageCircle className="size-4" />
                Send Artwork Now
              </a>
            )}
          </div>
        )}
      </div>

      {/* Items + Free items */}
      <div className="rounded-3xl border-2 border-ink bg-card p-6 shadow-sticker-sm sm:p-7">
        <h2 className="mb-4 flex items-center gap-2 border-b border-line pb-3 font-display text-lg font-black uppercase tracking-tight">
          <Package className="size-5 text-peel" />
          Order Items ({totalPaidQty} paid{totalFreeQty > 0 ? ` + ${totalFreeQty} free` : ""})
        </h2>

        <ul className="divide-y divide-line">
          {order.order_items.map((item) => {
            const paidQty = item.quantity - item.free_quantity;
            return (
              <li key={item.id} className="flex items-center justify-between gap-4 py-3.5 first:pt-1">
                <div>
                  <p className="font-display text-sm font-extrabold">{item.product_name}</p>
                  <p className="text-xs text-ink-soft">
                    {item.variant_name ?? "Standard"} · Paid Qty {paidQty} × {formatPrice(Number(item.unit_price))}
                  </p>
                </div>
                <p className="font-mono text-sm font-bold">{formatPrice(Number(item.line_total))}</p>
              </li>
            );
          })}
        </ul>

        {freeRows.length > 0 && (
          <div className="mt-5 rounded-2xl border-2 border-ink bg-ink p-4 text-card">
            <p className="label mb-2.5 flex items-center gap-1.5 text-peel">
              <Gift className="size-3.5" />
              Included Free Offer Items ({totalFreeQty})
            </p>
            <ul className="space-y-2 text-xs">
              {freeRows.map((item) => (
                <li key={`free-${item.id}`} className="flex items-center justify-between gap-2">
                  <div>
                    <span className="mr-2 inline-block rounded bg-peel px-1.5 py-0.5 font-display text-[0.65rem] font-black uppercase text-card">
                      FREE ×{item.free_quantity}
                    </span>
                    <span className="font-semibold">{item.product_name}</span>
                    {item.variant_name && <span className="text-card/70"> · {item.variant_name}</span>}
                  </div>
                  <span className="font-mono font-bold text-peel">FREE</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        <dl className="mt-6 space-y-2 border-t border-line pt-4 text-sm">
          <div className="flex justify-between text-ink-soft">
            <dt>Subtotal (incl. free value)</dt>
            <dd className="font-mono font-semibold text-ink">{formatPrice(Number(order.subtotal))}</dd>
          </div>
          {Number(order.discount_total) > 0 && (
            <div className="flex justify-between font-medium text-peel">
              <dt>Promotional Savings</dt>
              <dd className="font-mono font-bold">-{formatPrice(Number(order.discount_total))}</dd>
            </div>
          )}
          <div className="flex justify-between text-ink-soft">
            <dt>Delivery</dt>
            <dd className="font-mono font-semibold text-ink">
              {Number(order.shipping_total) === 0 ? "Free" : formatPrice(Number(order.shipping_total))}
            </dd>
          </div>
          <div className="flex items-baseline justify-between border-t-2 border-ink pt-3.5">
            <dt className="font-display text-base font-black uppercase">{isBank ? "Pay by bank transfer" : "Payable on Delivery (COD)"}</dt>
            <dd className="font-mono text-2xl font-bold text-ink">{formatPrice(Number(order.total))}</dd>
          </div>
        </dl>
      </div>

      {/* Delivery & payment summary */}
      <div className="grid gap-5 sm:grid-cols-2">
        <div className="rounded-3xl border-2 border-ink bg-card p-6 shadow-sticker-sm">
          <h2 className="mb-3 flex items-center gap-2 font-display text-sm font-black uppercase tracking-wide">
            <MapPin className="size-4 text-peel" />
            Delivery Details
          </h2>
          <p className="text-sm font-semibold">{order.customer_name}</p>
          <p className="mt-1 text-sm text-ink-soft">{order.address}</p>
          <p className="text-sm text-ink-soft">
            {order.city}
            {order.postal_code ? `, ${order.postal_code}` : ""}
          </p>
          <p className="mt-2 font-mono text-xs text-ink-soft">Phone: {order.phone}</p>
          {order.whatsapp && <p className="font-mono text-xs text-ink-soft">WhatsApp: {order.whatsapp}</p>}
          {order.email && <p className="text-xs text-ink-soft">Email: {order.email}</p>}
          {order.notes && (
            <p className="mt-3 rounded-xl bg-paper p-3 text-xs text-ink-soft">
              <strong className="text-ink">Notes:</strong> {order.notes}
            </p>
          )}
        </div>

        <div className="flex flex-col justify-between rounded-3xl border-2 border-ink bg-card p-6 shadow-sticker-sm">
          <div>
            <h2 className="mb-3 flex items-center gap-2 font-display text-sm font-black uppercase tracking-wide">
              <Banknote className="size-4 text-peel" />
              Payment &amp; Status
            </h2>
            <p className="text-sm font-semibold">{paymentLabel(order.payment_method)}</p>
            <p className="mt-1 text-xs leading-relaxed text-ink-soft">
              {isBank ? (
                <>
                  Transfer <strong className="text-ink">{formatPrice(Number(order.total))}</strong> using the account details above. Nothing to pay at your door.
                </>
              ) : (
                <>
                  Keep <strong className="text-ink">{formatPrice(Number(order.total))}</strong> ready in cash when the rider delivers your parcel.
                </>
              )}
            </p>
            <p className="mt-4 inline-block rounded-full border-2 border-ink bg-paper px-3.5 py-1 font-display text-xs font-bold uppercase tracking-wider">
              Status: {order.status}
            </p>
          </div>
          <ButtonLink href="/shop" size="md" variant="ink" className="mt-6 w-full">
            Continue Shopping
          </ButtonLink>
        </div>
      </div>
    </div>
  );
}

export default function OrderConfirmationPage({
  params,
  searchParams,
}: {
  params: Promise<{ orderNumber: string }>;
  searchParams: Promise<{ t?: string }>;
}) {
  return (
    <section className="container-x pb-24 pt-10 md:pb-32 md:pt-14">
      <Suspense
        fallback={
          <div className="mx-auto h-80 max-w-2xl animate-pulse rounded-3xl bg-paper-deep" />
        }
      >
        <OrderReceipt paramsPromise={params} searchParamsPromise={searchParams} />
      </Suspense>
    </section>
  );
}
