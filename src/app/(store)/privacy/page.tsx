import type { Metadata } from "next";
import Link from "next/link";
import { policies } from "@/config/policies";
import { metaPixelId } from "@/lib/analytics/meta-pixel";

export const metadata: Metadata = {
  title: "Privacy",
  description: "What STICKSTORE collects when you order, why, and who sees it.",
};

export default function PrivacyPage() {
  return (
    <section className="container-x pb-24 pt-10 md:pb-32 md:pt-14">
      <div className="mx-auto max-w-2xl">
        <p className="label mb-3 text-peel">Help</p>
        <h1 className="text-[clamp(2.2rem,5vw,3.6rem)] font-black leading-[0.95]">Privacy</h1>
        <p className="mt-3 text-sm text-ink-mute">Last updated {policies.updated}</p>

        <div className="mt-10 space-y-10 text-base leading-relaxed text-ink-soft">
          <section>
            <h2 className="mb-3 text-xl font-black text-ink">What we collect</h2>
            <p>When you place an order we keep your name, phone and WhatsApp number, delivery address and city, email if you give one, any notes, and the items you ordered. Photos you send for custom prints reach us on WhatsApp.</p>
          </section>

          <section>
            <h2 className="mb-3 text-xl font-black text-ink">Why</h2>
            <p>We use these details only to confirm, print and deliver your order and to contact you about it. We share your name, phone and address with the courier that delivers your parcel. We don&apos;t sell your details.</p>
          </section>

          <section>
            <h2 className="mb-3 text-xl font-black text-ink">Recent orders on the site</h2>
            <p>To show that the shop is active, product pages may show a short note about a recent order: a first name, a city and the product. We never show surnames, phone numbers or addresses.</p>
          </section>

          <section>
            <h2 className="mb-3 text-xl font-black text-ink">Your bag and cookies</h2>
            <p>
              Your bag is saved in your own browser so it&apos;s still there when you come back.
              {metaPixelId &&
                " We use the Meta Pixel to measure how our Facebook and Instagram ads work. It tells Meta which pages you visit here and when you add to your bag or order, and Meta may use cookies to do this."}
            </p>
          </section>

          <section>
            <h2 className="mb-3 text-xl font-black text-ink">Your choices</h2>
            <p>To see, correct or delete the details we hold about you, <Link href="/contact" className="font-semibold text-ink underline underline-offset-4">contact us</Link> with your order number.</p>
          </section>
        </div>
      </div>
    </section>
  );
}
