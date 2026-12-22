import type { Metadata } from "next";
import { PolicyPage } from "@/components/policy/policy-page";
import { getStoreSettings } from "@/lib/catalog/queries";
import { formatPrice } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Delivery & Returns",
  description: "Delivery charges, free delivery, Cash on Delivery, and what to do if your STICKSTORE order arrives damaged or wrong.",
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
      intro="What delivery costs, when we start printing, and how we fix it if something goes wrong."
      sections={[
        {
          title: "Delivery charges",
          body: (
            <ul>
              <li>We deliver across Pakistan.</li>
              <li>
                Delivery is <strong>{s.shippingFee > 0 ? formatPrice(s.shippingFee) : "free"}</strong>
                {s.shippingFee > 0 ? " per order." : "."}
              </li>
              {s.shippingFee > 0 && s.freeShippingThreshold !== null && (
                <li>
                  Cash on Delivery: free delivery from <strong>{formatPrice(s.freeShippingThreshold)}</strong>.
                </li>
              )}
              {s.shippingFee > 0 && s.bank !== null && bankFreeFrom !== null && (
                <li>
                  Bank transfer: free delivery from <strong>{formatPrice(bankFreeFrom)}</strong>.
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
                Tell us on WhatsApp <strong>within 7 days</strong> of getting your parcel. Send your order number and a photo of the problem.
              </p>
              <p>
                If it arrived damaged, or we sent the wrong item or left one out, we&apos;ll <strong>reprint or send it again free</strong>, delivery included.
              </p>
            </>
          ),
        },
        {
          title: "Changed your mind",
          body: (
            <>
              <p>You can cancel or change your order free of charge until we start printing. Just message us with your order number.</p>
              <p>
                Because each item is printed for you, we can&apos;t take back prints that arrived in good condition. That includes custom prints made from the photo or text you approved.
              </p>
            </>
          ),
        },
      ]}
    />
  );
}
