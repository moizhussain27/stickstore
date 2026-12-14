import type { Metadata } from "next";
import Link from "next/link";
import { CheckoutView } from "@/components/checkout/checkout-view";

export const metadata: Metadata = {
  title: "Cash on Delivery Checkout",
  description: "Complete your STICKSTORE Cash on Delivery order.",
  robots: { index: false, follow: false },
};

export default function CheckoutPage() {
  return (
    <section className="container-x pb-24 pt-8 md:pb-32 md:pt-12">
      <nav aria-label="Breadcrumb" className="mb-6 flex items-center gap-2 text-xs font-medium text-ink-soft">
        <Link href="/" className="hover:text-peel">Home</Link>
        <span aria-hidden>/</span>
        <Link href="/cart" className="hover:text-peel">Your Bag</Link>
        <span aria-hidden>/</span>
        <span className="font-semibold text-ink">Checkout</span>
      </nav>

      <header className="mb-10">
        <p className="label mb-2 text-peel">Cash on Delivery</p>
        <h1 className="text-[clamp(2.1rem,4.8vw,3.6rem)] font-black">Complete your order.</h1>
      </header>

      <CheckoutView />
    </section>
  );
}
