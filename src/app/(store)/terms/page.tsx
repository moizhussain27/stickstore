import type { Metadata } from "next";
import Link from "next/link";
import { PolicyPage } from "@/components/policy/policy-page";

export const metadata: Metadata = {
  title: "Terms",
  description: "The simple rules for ordering posters, keychains, stickers and custom prints from STICKSTORE.",
  alternates: { canonical: "/terms" },
};

export default function TermsPage() {
  return (
    <PolicyPage
      href="/terms"
      title="The simple rules."
      intro="Placing an order means you agree to these. We've kept them short."
      sections={[
        {
          title: "Orders",
          body: (
            <>
              <p>We confirm every order on WhatsApp before printing. If we can&apos;t reach you, we may not be able to send it.</p>
              <p>If something runs out or a price on the site was clearly a mistake, we&apos;ll tell you before we print, and you can cancel.</p>
            </>
          ),
        },
        {
          title: "Prices and offers",
          body: (
            <>
              <p>Prices are in Pakistani rupees. Your full total, with delivery, is shown before you place the order.</p>
              <p>Offers are added to your bag automatically, on the products that say so. Free items match the type and size you&apos;re buying.</p>
            </>
          ),
        },
        {
          title: "Your photos and designs",
          body: (
            <>
              <p>Send us only photos and designs you&apos;re allowed to use. We use them to make your order and nothing else, unless you say yes.</p>
              <p>We can turn down a design that is hateful, abusive or against the law.</p>
            </>
          ),
        },
        {
          title: "How prints look",
          body: <p>Colours can look slightly different on paper than on your screen. A small or blurry photo will also print blurry; we&apos;ll warn you if we notice.</p>,
        },
        {
          title: "Problems and returns",
          body: (
            <p>
              See <Link href="/delivery-returns" className="font-bold text-peel underline underline-offset-4">Delivery &amp; Returns</Link> for damaged, wrong or missing items and cancelling.
            </p>
          ),
        },
      ]}
    />
  );
}
