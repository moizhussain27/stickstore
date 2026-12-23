import { ArrowLeft, MessageCircle, Phone } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { deleteOrder } from "@/app/admin/actions/orders";
import { ActionForm, SubmitButton } from "@/components/admin/form";
import { OrderStatusForm } from "@/components/admin/order-status-form";
import { Card, PageHeader, Pill, StatusBadge, adminButton } from "@/components/admin/ui";
import { getOrder } from "@/lib/admin/queries";
import { paymentLabel } from "@/lib/payment";
import { formatPrice } from "@/lib/utils";

export const metadata: Metadata = { title: "Order" };

const dateTime = new Intl.DateTimeFormat("en-PK", { dateStyle: "medium", timeStyle: "short" });

/** Pakistani local numbers (03xx…) → international digits for wa.me links. */
function waNumber(raw: string) {
  const d = raw.replace(/\D/g, "");
  if (d.startsWith("92")) return d;
  if (d.startsWith("0")) return `92${d.slice(1)}`;
  return d;
}

export default async function AdminOrderPage({ params }: PageProps<"/admin/orders/[id]">) {
  const { id } = await params;
  const order = await getOrder(id);
  if (!order) notFound();

  const wa = waNumber(order.whatsapp || order.phone);
  const hasCustom = order.items.some((i) => i.customization);
  const isBank = order.paymentMethod === "bank_transfer";
  const waText = encodeURIComponent(
    `Assalam o Alaikum ${order.customerName}! Thank you for your STICKSTORE order ${order.orderNumber} (${formatPrice(order.total)}, ${paymentLabel(order.paymentMethod)}).` +
      (hasCustom ? " Please send the photos/artwork for your custom items here." : isBank ? "" : " We're confirming your order now.") +
      (isBank ? " Please send a screenshot of your bank transfer so we can start printing." : ""),
  );

  return (
    <>
      <Link href="/admin/orders" className="mb-4 inline-flex items-center gap-1.5 text-sm font-semibold text-ink-soft hover:text-ink">
        <ArrowLeft className="size-4" aria-hidden /> All orders
      </Link>
      <PageHeader
        eyebrow={dateTime.format(new Date(order.createdAt))}
        title={order.orderNumber}
        description={
          <span className="flex flex-wrap items-center gap-2">
            <StatusBadge status={order.status} /> {paymentLabel(order.paymentMethod)} · {formatPrice(order.total)}
            {order.source === "manual" && <Pill>Added by hand</Pill>}
            {isBank && order.status === "pending" && <Pill tone="peel">Check your bank before printing</Pill>}
          </span>
        }
        actions={
          <>
            <a href={`https://wa.me/${wa}?text=${waText}`} target="_blank" rel="noopener noreferrer" className={adminButton("peel")}>
              <MessageCircle className="size-4" aria-hidden /> WhatsApp
            </a>
            <a href={`tel:${order.phone.replace(/[^\d+]/g, "")}`} className={adminButton("outline")}>
              <Phone className="size-4" aria-hidden /> Call
            </a>
          </>
        }
      />

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="space-y-5">
          <Card title="Items">
            <ul className="divide-y divide-line">
              {order.items.map((item) => {
                const paid = item.quantity - item.freeQuantity;
                return (
                  <li key={item.id} className="flex flex-wrap items-start justify-between gap-3 py-3">
                    <div className="min-w-0">
                      <p className="font-semibold">
                        {item.productId ? (
                          <Link href={`/admin/products/${item.productId}`} className="hover:text-peel">
                            {item.productName}
                          </Link>
                        ) : (
                          item.productName
                        )}
                      </p>
                      {item.variantName && <p className="text-sm text-ink-soft">{item.variantName}</p>}
                      <p className="mt-1 flex flex-wrap gap-1.5 text-xs">
                        <Pill>{paid} paid × {formatPrice(item.unitPrice)}</Pill>
                        {item.freeQuantity > 0 && <Pill tone="peel">+{item.freeQuantity} free</Pill>}
                        {item.customization && <Pill tone="ink">Custom artwork</Pill>}
                      </p>
                      <StudioDesigns customization={item.customization} />
                    </div>
                    <p className="font-mono font-semibold">{formatPrice(item.lineTotal)}</p>
                  </li>
                );
              })}
            </ul>
            <dl className="mt-4 space-y-1.5 border-t-2 border-ink pt-4 text-sm">
              <div className="flex justify-between">
                <dt className="text-ink-soft">Subtotal</dt>
                <dd className="font-mono">{formatPrice(order.subtotal)}</dd>
              </div>
              {order.discountTotal > 0 && (
                <div className="flex justify-between text-leaf">
                  <dt>Offers</dt>
                  <dd className="font-mono">−{formatPrice(order.discountTotal)}</dd>
                </div>
              )}
              <div className="flex justify-between">
                <dt className="text-ink-soft">Shipping</dt>
                <dd className="font-mono">{order.shippingTotal ? formatPrice(order.shippingTotal) : "Free"}</dd>
              </div>
              <div className="flex justify-between pt-1 font-display text-lg font-black">
                <dt>{isBank ? "Total (bank transfer)" : "Total to collect"}</dt>
                <dd className="font-mono">{formatPrice(order.total)}</dd>
              </div>
            </dl>
          </Card>

          {order.notes && (
            <Card title="Customer note">
              <p className="whitespace-pre-wrap text-sm leading-relaxed">{order.notes}</p>
            </Card>
          )}
        </div>

        <div className="space-y-5">
          <Card title="Status">
            <OrderStatusForm key={order.status} orderId={order.id} status={order.status} />
          </Card>

          <Card title="Customer">
            <dl className="space-y-3 text-sm">
              <div>
                <dt className="label text-ink-mute">Name</dt>
                <dd className="mt-0.5 font-semibold">{order.customerName}</dd>
              </div>
              <div>
                <dt className="label text-ink-mute">Phone</dt>
                <dd className="mt-0.5 font-mono">{order.phone}</dd>
              </div>
              {order.whatsapp && order.whatsapp !== order.phone && (
                <div>
                  <dt className="label text-ink-mute">WhatsApp</dt>
                  <dd className="mt-0.5 font-mono">{order.whatsapp}</dd>
                </div>
              )}
              {order.email && (
                <div>
                  <dt className="label text-ink-mute">Email</dt>
                  <dd className="mt-0.5 break-all">{order.email}</dd>
                </div>
              )}
              <div>
                <dt className="label text-ink-mute">Delivery address</dt>
                <dd className="mt-0.5 whitespace-pre-wrap leading-relaxed">
                  {order.address}
                  <br />
                  {order.city}
                  {order.postalCode ? ` ${order.postalCode}` : ""}
                </dd>
              </div>
            </dl>
          </Card>

          <Card title="Delete order" description="For test or fake orders. It can't be brought back. For a real order that didn't go ahead, use the status Cancelled.">
            <ActionForm action={deleteOrder.bind(null, order.id)} confirm={`Delete ${order.orderNumber} for good? This can't be undone.`}>
              <SubmitButton variant="danger" pendingLabel="Deleting…">
                Delete order
              </SubmitButton>
            </ActionForm>
          </Card>
        </div>
      </div>
    </>
  );
}

type StudioDesign = { quantity?: number; lines?: unknown; needs_artwork?: boolean };

/** Design choices a customer made in the Studio (text only — photos arrive on WhatsApp). */
function StudioDesigns({ customization }: { customization: Record<string, unknown> | null }) {
  const designs = Array.isArray(customization?.designs) ? (customization.designs as StudioDesign[]) : [];
  if (!designs.length) return null;
  return (
    <div className="mt-3 space-y-2">
      {designs.map((d, i) => (
        <div key={i} className="rounded-xl border border-line bg-paper px-3 py-2 text-xs">
          <p className="mb-1 font-display font-bold">
            Studio design {designs.length > 1 ? i + 1 : ""} · qty {d.quantity ?? 1}
            {d.needs_artwork ? <span className="ml-2 text-peel">waiting for photo on WhatsApp</span> : null}
          </p>
          <ul className="space-y-0.5 text-ink-soft">
            {(Array.isArray(d.lines) ? (d.lines as unknown[]) : []).map((l, j) => (
              <li key={j}>{String(l)}</li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}
