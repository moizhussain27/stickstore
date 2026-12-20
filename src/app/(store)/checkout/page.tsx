import type { Metadata } from "next";
import { TrackInitiateCheckout } from "@/components/analytics/pixel-events";
import { CheckoutView } from "@/components/checkout/checkout-view";

export const metadata: Metadata = {
  title: "Checkout",
  description: "Complete your STICKSTORE order.",
  robots: { index: false, follow: false },
};

export default function CheckoutPage() {
  return (
    <section className="container-x pb-20 pt-6 md:pb-28 md:pt-10">
      <TrackInitiateCheckout />
      <CheckoutView />
    </section>
  );
}
