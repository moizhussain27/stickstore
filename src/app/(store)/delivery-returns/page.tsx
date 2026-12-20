import type { Metadata } from "next";
import Link from "next/link";
import { policies } from "@/config/policies";
import { siteConfig } from "@/config/site";
import { getStoreSettings } from "@/lib/catalog/queries";
import { formatPrice } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Delivery & Returns",
  description: "Delivery charges, minimum order, Cash on Delivery and what happens if something arrives wrong or damaged.",
};

export default async function DeliveryReturnsPage() {
  const s = await getStoreSettings();
  const codFree = s.freeShippingThreshold;
  const bankFree = s.bank ? (s.bankTransferFreeThreshold ?? s.freeShippingThreshold) : null;
  const { whatsapp } = siteConfig.contact;

  return (
    <section className="container-x pb-24 pt-10 md:pb-32 md:pt-14">
      <div className="mx-auto max-w-2xl">
        <p className="label mb-3 text-peel">Help</p>
        <h1 className="text-[clamp(2.2rem,5vw,3.6rem)] font-black leading-[0.95]">Delivery &amp; returns</h1>
        <p className="mt-3 text-sm text-ink-mute">Last updated {policies.updated}</p>

        <div className="mt-10 space-y-10 text-base leading-relaxed text-ink-soft">
          <section>
            <h2 className="mb-3 text-xl font-black text-ink">Delivery charges</h2>
            <ul className="list-disc space-y-2 pl-5">
              {s.minOrderTotal > 0 && (
                <li>The minimum order is <strong className="text-ink">{formatPrice(s.minOrderTotal)}</strong>.</li>
              )}
              <li>
                {s.shippingFee > 0 ? (
                  <>Delivery anywhere in Pakistan costs <strong className="text-ink">{formatPrice(s.shippingFee)}</strong>.</>
                ) : (
                  <>Delivery anywhere in Pakistan is free.</>
                )}
              </li>
              {s.shippingFee > 0 && codFree !== null && (
                <li>Delivery is free on Cash on Delivery orders of <strong className="text-ink">{formatPrice(codFree)}</strong> or more.</li>
              )}
              {s.shippingFee > 0 && bankFree !== null && (
                <li>If you pay by bank transfer, delivery is free from <strong className="text-ink">{formatPrice(bankFree)}</strong>.</li>
              )}
              <li>Checkout always shows the exact delivery charge before you place your order.</li>
            </ul>
          </section>

          <section>
            <h2 className="mb-3 text-xl font-black text-ink">Paying</h2>
            <p>
              Pay in cash when the rider delivers your parcel.
              {s.bank && " You can also pay in advance by bank transfer; we start printing once the transfer arrives."}
            </p>
          </section>

          <section>
            <h2 className="mb-3 text-xl font-black text-ink">After you order</h2>
            <p>
              We confirm every order on WhatsApp before printing. For custom designs, send us your photo or file on
              WhatsApp with your order number, and we&apos;ll check it before it goes to print. We&apos;ll let you know
              when your parcel is on its way.
            </p>
          </section>

          <section>
            <h2 className="mb-3 text-xl font-black text-ink">Wrong, misprinted or damaged items</h2>
            <p>
              If something arrives wrong, misprinted or damaged, message us within{" "}
              <strong className="text-ink">{policies.reportWithinHours} hours</strong> of delivery with your order number
              and a photo of the item. We&apos;ll reprint it and send it again at no cost to you.
            </p>
          </section>

          <section>
            <h2 className="mb-3 text-xl font-black text-ink">Returns</h2>
            <p>
              Because every poster, card and keychain is printed for your order, we can&apos;t take back items that arrive
              as ordered. If you change your mind before we print, message us and we&apos;ll cancel the order.
            </p>
          </section>

          <section>
            <h2 className="mb-3 text-xl font-black text-ink">Questions</h2>
            <p>
              {whatsapp ? <>Message us on WhatsApp at <strong className="text-ink">{whatsapp}</strong>, or use </> : <>Use </>}
              the <Link href="/contact" className="font-semibold text-ink underline underline-offset-4">contact page</Link>.
            </p>
          </section>
        </div>
      </div>
    </section>
  );
}
