import type { Metadata } from "next";
import Link from "next/link";
import { CartPageView } from "@/components/cart/cart-page-view";

export const metadata: Metadata = {
  title: "Your Bag",
  description:
    "Review your STICKSTORE shopping bag, automatic per-product-type free offers, and server-verified totals.",
  robots: { index: false, follow: true },
};

export default function CartPage() {
  return (
    <section className="container-x pb-24 pt-8 md:pb-32 md:pt-12">
      <nav aria-label="Breadcrumb" className="mb-6 flex items-center gap-2 text-xs font-medium text-ink-soft">
        <Link href="/" className="hover:text-peel">Home</Link>
        <span aria-hidden>/</span>
        <span className="font-semibold text-ink">Your Bag</span>
      </nav>

      <header className="mb-10">
        <p className="label mb-2 text-peel">Shopping Bag</p>
        <h1 className="text-[clamp(2.2rem,5vw,3.8rem)] font-black">Review your bag &amp; offers.</h1>
      </header>

      <CartPageView />
    </section>
  );
}
