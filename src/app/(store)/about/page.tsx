import { ArrowRight, Gift, Layers, Printer, Truck } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import { BrandMark } from "@/components/layout/logo";
import { ButtonLink } from "@/components/ui/button";
import { Reveal } from "@/components/ui/reveal";

export const metadata: Metadata = {
  title: "About",
  alternates: { canonical: "/about" },
  description:
    "The story behind STICKSTORE — custom posters, keychains, PVC cards, sticker packs, and coloring books made to stand out.",
};

const pillars = [
  {
    icon: Printer,
    title: "Sharp Custom Printing",
    body: "From A4 and A5 prints to Wanted and Hexagon posters, we check every custom artwork before it hits the printer.",
  },
  {
    icon: Layers,
    title: "Made to Stick & Last",
    body: "Die-cut sticker packs and sturdy PVC card keychains (normal or laminated, with or without chain) built for everyday carry.",
  },
  {
    icon: Gift,
    title: "Clear, Fair Offers",
    body: "Buy 1 Get 1, Buy 10 Get 20, and Buy 20 Get 45 apply automatically per eligible product type — no coupon hunting.",
  },
  {
    icon: Truck,
    title: "Simple Cash on Delivery",
    body: "No card required at checkout. Confirm your order, send your custom photos if needed, and pay the rider in cash at your doorstep.",
  },
];

export default function AboutPage() {
  return (
    <div className="container-x pb-24 pt-10 md:pb-32 md:pt-14">
      {/* Intro split */}
      <section className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-6">
          <BrandMark variant="wordmark" tone="light" alt="STICKSTORE" className="mb-6 h-7 w-auto sm:h-8" />
          <p className="label mb-3 text-peel">About Us</p>
          <h1 className="text-[clamp(2.4rem,5.2vw,4.4rem)] font-black leading-[0.95]">
            Built for rooms that hate blank walls.
          </h1>
          <p className="mt-6 text-base leading-relaxed text-ink-soft md:text-lg">
            STICKSTORE started with a simple idea: decorating your space, laptop, or keyring shouldn&apos;t mean settling for generic prints or waiting weeks for overseas shipping.
          </p>
          <p className="mt-4 text-base leading-relaxed text-ink-soft">
            Whether it&apos;s a custom Wanted poster for a friend&apos;s birthday, a honeycomb of hexagon prints, laminated PVC keychains, sticker sheets, or coloring books for younger artists — everything is packed carefully and delivered Cash on Delivery.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <ButtonLink href="/shop" size="lg">
              Explore the Shop
              <ArrowRight className="size-4" strokeWidth={2.5} />
            </ButtonLink>
            <ButtonLink href="/contact" size="lg" variant="outline">
              Get in Touch
            </ButtonLink>
          </div>
        </div>

        <div className="lg:col-span-6">
          <div className="relative aspect-[4/3] overflow-hidden rounded-[1.75rem] border-2 border-ink bg-paper-deep shadow-sticker-lg">
            <Image
              src="/images/real/hero-posters.webp"
              alt="Dozens of our anime posters, printed and laid out on a red rug"
              fill
              priority
              sizes="(min-width: 1024px) 48vw, 96vw"
              className="object-cover"
            />
          </div>
        </div>
      </section>

      {/* Pillars */}
      <section className="mt-24">
        <p className="label mb-3 text-peel">What We Stand For</p>
        <h2 className="text-[clamp(2rem,4.5vw,3.4rem)] font-black">How STICKSTORE works.</h2>
        <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {pillars.map((item, i) => (
            <li key={item.title}>
              <Reveal delay={i * 0.06} className="h-full">
                <div className="flex h-full flex-col rounded-2xl border-2 border-ink bg-card p-6 shadow-sticker-sm">
                  <span className="grid size-11 place-items-center rounded-xl border-2 border-ink bg-peel text-card">
                    <item.icon className="size-5" strokeWidth={2.3} />
                  </span>
                  <h3 className="mt-5 font-display text-lg font-extrabold">{item.title}</h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-ink-soft">{item.body}</p>
                </div>
              </Reveal>
            </li>
          ))}
        </ul>
      </section>

      {/* Brand signature card using official stacked logo */}
      <section className="mt-24 rounded-[1.75rem] border-2 border-ink bg-ink p-8 text-card shadow-sticker-lg sm:p-12">
        <div className="flex flex-col items-start justify-between gap-8 md:flex-row md:items-center">
          <div className="flex flex-col items-start gap-6 sm:flex-row sm:items-center">
            <BrandMark variant="stacked" tone="dark" alt="STICKSTORE" className="h-24 w-auto shrink-0" />
            <div className="max-w-lg">
              <h2 className="text-2xl font-black sm:text-3xl">Have a custom bulk request?</h2>
              <p className="mt-2 text-sm leading-relaxed text-card/75">
                Events, university clubs, giveaways, or studio merch — reach out and we&apos;ll help you put together the exact mix of posters, keychains, or stickers.
              </p>
            </div>
          </div>
          <ButtonLink href="/contact" size="lg" variant="primary" className="shrink-0">
            Contact STICKSTORE
          </ButtonLink>
        </div>
      </section>
    </div>
  );
}
