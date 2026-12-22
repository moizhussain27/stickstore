import { Mail, MessageCircle, Phone, Truck } from "lucide-react";
import type { Metadata } from "next";
import { ContactForm } from "@/components/contact/contact-form";
import { BrandMark } from "@/components/layout/logo";
import { siteConfig } from "@/config/site";
import { waLink } from "@/lib/whatsapp";

export const metadata: Metadata = {
  title: "Contact",
  alternates: { canonical: "/contact" },
  description: "Contact STICKSTORE for custom poster requests, order updates, or bulk prints.",
};

export default function ContactPage() {
  const { contact } = siteConfig;

  return (
    <section className="container-x pb-24 pt-10 md:pb-32 md:pt-14">
      <div className="grid gap-12 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <p className="label mb-3 text-peel">Contact</p>
          <h1 className="text-[clamp(2.3rem,5vw,4rem)] font-black">Let&apos;s print something great.</h1>
          <p className="mt-4 text-base leading-relaxed text-ink-soft">
            Questions about custom poster photos, keychain finishes, offer rules, or an existing Cash on Delivery order? Drop us a message and we&apos;ll get right back to you.
          </p>

          <div className="mt-8 space-y-3">
            {contact.whatsapp && (
              <a
                href={waLink(contact.whatsapp) ?? undefined}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3.5 rounded-2xl border-2 border-ink bg-card p-4 transition-transform hover:-translate-y-0.5 hover:shadow-sticker-sm"
              >
                <span className="grid size-10 place-items-center rounded-xl bg-peel text-card">
                  <MessageCircle className="size-5" />
                </span>
                <div>
                  <p className="label text-ink-mute">WhatsApp</p>
                  <p className="font-display text-sm font-bold">{contact.whatsapp}</p>
                </div>
              </a>
            )}
            {contact.phone && (
              <a
                href={`tel:${contact.phone}`}
                className="flex items-center gap-3.5 rounded-2xl border-2 border-ink bg-card p-4 transition-transform hover:-translate-y-0.5 hover:shadow-sticker-sm"
              >
                <span className="grid size-10 place-items-center rounded-xl bg-ink text-card">
                  <Phone className="size-5" />
                </span>
                <div>
                  <p className="label text-ink-mute">Phone</p>
                  <p className="font-display text-sm font-bold">{contact.phone}</p>
                </div>
              </a>
            )}
            {contact.email && (
              <a
                href={`mailto:${contact.email}`}
                className="flex items-center gap-3.5 rounded-2xl border-2 border-ink bg-card p-4 transition-transform hover:-translate-y-0.5 hover:shadow-sticker-sm"
              >
                <span className="grid size-10 place-items-center rounded-xl bg-ink text-card">
                  <Mail className="size-5" />
                </span>
                <div>
                  <p className="label text-ink-mute">Email</p>
                  <p className="font-display text-sm font-bold">{contact.email}</p>
                </div>
              </a>
            )}

            <div className="flex items-start gap-3.5 rounded-2xl border-2 border-ink bg-paper-deep/70 p-4">
              <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-ink text-card">
                <Truck className="size-5" />
              </span>
              <div className="text-xs leading-relaxed text-ink-soft">
                <p className="font-display text-sm font-bold text-ink">Custom Artwork &amp; Delivery</p>
                <p className="mt-1">
                  Ordering custom posters or keychains? Checkout takes under a minute — we confirm custom artwork directly on WhatsApp before printing.
                </p>
              </div>
            </div>
          </div>

          <div className="mt-10 hidden lg:block">
            <BrandMark variant="horizontal" tone="light" alt="STICKSTORE" className="h-8 w-auto opacity-80" />
          </div>
        </div>

        <div className="lg:col-span-7">
          <ContactForm />
        </div>
      </div>
    </section>
  );
}
