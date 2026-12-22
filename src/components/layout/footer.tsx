import Link from "next/link";
import { siteConfig } from "@/config/site";
import { getCategories } from "@/lib/catalog/queries";
import { BrandMark } from "./logo";

export async function Footer() {
  const categories = await getCategories();
  const { contact, social } = siteConfig;

  return (
    <footer className="mt-auto border-t-2 border-ink bg-ink text-card">
      <div className="container-x grid gap-12 pb-12 pt-16 md:grid-cols-12 md:pt-20">
        {/* Vertical brand column using official stacked dark transparent logo */}
        <div className="flex flex-col items-start md:col-span-5">
          <Link href="/" aria-label="STICKSTORE — Home" className="inline-block transition-opacity hover:opacity-90">
            <BrandMark variant="stacked" tone="dark" alt="STICKSTORE" className="h-24 w-auto md:h-28" />
          </Link>
          <p className="mt-5 max-w-sm text-sm leading-relaxed text-card/70">
            Custom posters, keychains, PVC cards, sticker packs, and coloring books — printed sharp and delivered with Cash on Delivery.
          </p>
        </div>

        <nav aria-label="Shop" className="md:col-span-3">
          <h3 className="label mb-4 text-card/45">Shop</h3>
          <ul className="space-y-2.5 text-sm">
            <li><Link className="text-card/85 transition-colors hover:text-peel" href="/shop">Shop All</Link></li>
            {categories.map((c) => (
              <li key={c.id}>
                <Link className="text-card/85 transition-colors hover:text-peel" href={`/category/${c.slug}`}>{c.name}</Link>
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-label="Help" className="md:col-span-2">
          <h3 className="label mb-4 text-card/45">Company</h3>
          <ul className="space-y-2.5 text-sm">
            <li><Link className="text-card/85 transition-colors hover:text-peel" href="/#offers">Special Offers</Link></li>
            <li><Link className="text-card/85 transition-colors hover:text-peel" href="/about">About Us</Link></li>
            <li><Link className="text-card/85 transition-colors hover:text-peel" href="/contact">Contact</Link></li>
            <li><Link className="text-card/85 transition-colors hover:text-peel" href="/delivery-returns">Delivery &amp; Returns</Link></li>
            <li><Link className="text-card/85 transition-colors hover:text-peel" href="/privacy">Privacy</Link></li>
            <li><Link className="text-card/85 transition-colors hover:text-peel" href="/terms">Terms</Link></li>
            {contact.email && (
              <li><a className="text-card/85 transition-colors hover:text-peel" href={`mailto:${contact.email}`}>{contact.email}</a></li>
            )}
            {contact.phone && (
              <li><a className="text-card/85 transition-colors hover:text-peel" href={`tel:${contact.phone}`}>{contact.phone}</a></li>
            )}
          </ul>
        </nav>

        <div className="md:col-span-2">
          <h3 className="label mb-4 text-card/45">{social.length > 0 ? "Follow" : "Orders"}</h3>
          {social.length > 0 ? (
            <ul className="space-y-2.5 text-sm">
              {social.map((s) => (
                <li key={s.label}>
                  <a className="text-card/85 transition-colors hover:text-peel" href={s.href} target="_blank" rel="noopener noreferrer">
                    {s.label}
                  </a>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm leading-relaxed text-card/70">
              Cash on Delivery nationwide. Custom artwork confirmed on WhatsApp after ordering.
            </p>
          )}
        </div>
      </div>

      {/* Official white wordmark display strip (no text substitute) */}
      <div className="container-x overflow-hidden pb-6 pt-2">
        <BrandMark
          variant="wordmark"
          tone="dark"
          alt=""
          className="h-auto w-full max-w-none opacity-[0.09]"
        />
      </div>

      <div className="container-x flex flex-col gap-2 border-t border-card/15 py-6 text-xs text-card/55 sm:flex-row sm:items-center sm:justify-between">
        <p>© {siteConfig.name}. All rights reserved.</p>
        <p className="label text-card/50">Posters · Keychains · Stickers · Coloring Books</p>
      </div>
    </footer>
  );
}
