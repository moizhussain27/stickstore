import { ArrowUpRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { BrandMark } from "@/components/layout/logo";
import { Reveal } from "@/components/ui/reveal";
import { siteConfig } from "@/config/site";

const gallery = [
  { src: "/images/hero-wall-collage.jpg", alt: "STICKSTORE poster and sticker wall collage", href: "/category/custom-posters", span: "col-span-2 row-span-2" },
  { src: "/images/wanted-poster.jpg", alt: "Custom Wanted poster pinned to wall", href: "/product/custom-wanted-poster", span: "col-span-1" },
  { src: "/images/sticker-pack.jpg", alt: "Die-cut vinyl stickers spilling from envelope", href: "/product/sticker-pack", span: "col-span-1" },
  { src: "/images/hexagon-posters.jpg", alt: "Hexagon poster honeycomb arrangement", href: "/product/custom-hexagon-poster", span: "col-span-1" },
  { src: "/images/coloring-books.jpg", alt: "Pack of five coloring books with free colors", href: "/product/coloring-book-pack", span: "col-span-1" },
];

export function SocialGallery() {
  const primarySocial = siteConfig.social[0];

  return (
    <section className="container-x py-20 md:py-28" aria-labelledby="gallery-title">
      <div className="mb-10 flex flex-wrap items-end justify-between gap-4 md:mb-14">
        <div className="flex items-center gap-4">
          <BrandMark variant="icon" tone="light" alt="" className="hidden h-12 w-12 sm:block" />
          <div>
            <p className="label mb-2 text-peel">Community Wall</p>
            <h2 id="gallery-title" className="text-[clamp(2rem,4.6vw,3.6rem)] font-black">
              Spotted in the wild.
            </h2>
          </div>
        </div>

        {primarySocial ? (
          <a
            href={primarySocial.href}
            target="_blank"
            rel="noopener noreferrer"
            className="group inline-flex items-center gap-2 font-display text-sm font-bold underline decoration-2 underline-offset-[6px] hover:decoration-peel"
          >
            Follow on {primarySocial.label}
            <ArrowUpRight className="size-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </a>
        ) : (
          <Link
            href="/shop"
            className="group inline-flex items-center gap-2 font-display text-sm font-bold underline decoration-2 underline-offset-[6px] hover:decoration-peel"
          >
            Shop the wall
            <ArrowUpRight className="size-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </Link>
        )}
      </div>

      <div className="grid grid-cols-2 gap-3.5 md:grid-cols-4 md:gap-4">
        {gallery.map((item, i) => (
          <Reveal key={item.src} delay={i * 0.05} className={item.span}>
            <Link
              href={item.href}
              className="group relative block h-full min-h-[12rem] overflow-hidden rounded-2xl border-2 border-ink bg-paper-deep transition-[transform,box-shadow] duration-300 hover:-translate-y-1 hover:shadow-sticker md:min-h-[16rem]"
            >
              <div className={i === 0 ? "relative aspect-[4/3] h-full w-full" : "relative aspect-square h-full w-full"}>
                <Image
                  src={item.src}
                  alt={item.alt}
                  fill
                  sizes={i === 0 ? "(min-width: 768px) 48vw, 96vw" : "(min-width: 768px) 24vw, 48vw"}
                  className="object-cover transition-transform duration-500 ease-[var(--ease-out-quint)] group-hover:scale-[1.06]"
                />
              </div>
              <span className="absolute bottom-3 right-3 grid size-9 translate-y-2 place-items-center rounded-full border-2 border-ink bg-card text-ink opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
                <ArrowUpRight className="size-4" />
              </span>
            </Link>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
