import type { Metadata } from "next";
import { PolicyPage } from "@/components/policy/policy-page";
import { siteConfig } from "@/config/site";
import { getStoreSettings } from "@/lib/catalog/queries";
import { formatPrice } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Delivery & Returns",
  description: "Delivery in 3 to 8 days across Pakistan, delivery charges, free delivery, Cash on Delivery, and what to do if your STICKSTORE order arrives damaged or wrong.",
  alternates: { canonical: "/delivery-returns" },
};

export default async function DeliveryReturnsPage() {
  // The amounts come from Admin → Settings, so this page always matches the checkout.
  const s = await getStoreSettings();
  const bankFreeFrom = s.bankTransferFreeThreshold ?? s.freeShippingThreshold;
  return (
    <PolicyPage
      href="/delivery-returns"
      title="Delivery & returns."
      intro="How long delivery takes, what it costs, when we start printing, and how we fix it if something goes wrong."
      sections={[
        {
          title: "Delivery time & charges",
          body: (
            <ul>
              <li>
                We deliver across Pakistan. Orders arrive in <strong>{siteConfig.deliveryTime}</strong>.
              </li>
              <li>
                Cash on Delivery: <strong>{s.shippingFee > 0 ? formatPrice(s.shippingFee) : "free"}</strong>
                {s.shippingFee > 0 && s.freeShippingThreshold !== null && (
                  <>, or free from <strong>{formatPrice(s.freeShippingThreshold)}</strong></>
                )}
                .
              </li>
              {s.bank !== null && (
                <li>
                  Bank transfer: <strong>{s.bankTransferFee > 0 ? formatPrice(s.bankTransferFee) : "free"}</strong>
                  {s.bankTransferFee > 0 && bankFreeFrom !== null && (
                    <>, or free from <strong>{formatPrice(bankFreeFrom)}</strong></>
                  )}
                  .
                </li>
              )}
              {s.minOrderTotal > 0 && (
                <li>
                  The smallest order is <strong>{formatPrice(s.minOrderTotal)}</strong>, before delivery.
                </li>
              )}
            </ul>
          ),
        },
        ...(s.codAdvance > 0
          ? [
              {
                title: "Cash on Delivery advance",
                body: (
                  <>
                    <p>
                      For Cash on Delivery we ask for <strong>{formatPrice(s.codAdvance)} of your total in advance</strong>, so we know the order is real. We share the account details on WhatsApp when we confirm your order, and start printing once we have it.
                    </p>
                    <p>
                      <strong>It is not an extra charge.</strong> If your total is {formatPrice(s.codAdvance + 1000)}, you send {formatPrice(s.codAdvance)} first and pay the rider {formatPrice(1000)} in cash.
                    </p>
                  </>
                ),
              },
            ]
          : []),
        {
          title: "When we print",
          body: (
            <>
              <p>
                Everything is printed for your order. We confirm it on WhatsApp first, and for custom prints we also confirm your photo or design.
              </p>
              {s.bank !== null && <p>If you pay by bank transfer, printing starts once we&apos;ve received your payment.</p>}
              <p>Need it by a certain date, like a birthday? Ask us on WhatsApp before you order.</p>
            </>
          ),
        },
        {
          title: "Damaged, wrong or missing",
          body: (
            <>
              <p>
                Message us on WhatsApp <strong>within 7 days</strong> of getting your parcel, with:
              </p>
              <ul>
                <li>your order number,</li>
                <li>
                  <strong>one uncut video of you opening the sealed parcel</strong>, with the address label showing, and
                </li>
                <li>clear photos of the problem.</li>
              </ul>
              <p>
                We check every claim. If the damage happened before it reached you, or we sent the wrong item or left one out, we reprint or send <strong>that item</strong> once, free, delivery included.
              </p>
              <p>
                Without the opening video we can&apos;t approve a free reprint. We don&apos;t cover damage after delivery, such as from sticking, peeling, water or bending. We may ask for the item back.
              </p>
            </>
          ),
        },
        {
          title: "Changed your mind",
          body: (
            <>
              <p>
                <strong>Once your parcel is dispatched, you can&apos;t change your mind.</strong> After that we can&apos;t cancel, change, take back or refund the order for a change of mind.
              </p>
              <p>You can cancel or change it free of charge until we start printing. If printing has started, message us and we&apos;ll tell you what is still possible.</p>
              <p>Each item is printed for you, so we don&apos;t take back prints that arrived in good condition, custom prints included.</p>
            </>
          ),
        },
      ]}
    />
  );
}
