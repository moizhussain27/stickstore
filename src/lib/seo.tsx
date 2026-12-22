import { siteConfig } from "@/config/site";
import { fromPrice } from "@/lib/utils";
import type { Product } from "@/types/catalog";

const abs = (path: string) => new URL(path, siteConfig.url).toString();

/** Facts for Google in its own format. "<" is escaped so no text in the data can close the tag. */
export function JsonLd({ data }: { data: Record<string, unknown> }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
}

export function breadcrumbLd(trail: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: trail.map((t, i) => ({ "@type": "ListItem", position: i + 1, name: t.name, item: abs(t.path) })),
  };
}

export function productLd(p: Product) {
  const prices = p.variants.map((v) => v.price ?? p.basePrice).filter((n): n is number => n !== null);
  const low = fromPrice(p.basePrice, p.variants);
  const inStock = p.variants.some((v) => !v.trackStock || v.stock > 0);
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: p.name,
    description: p.description ?? p.tagline ?? undefined,
    image: p.images.slice(0, 5).map((i) => abs(i.url)),
    category: p.categoryName,
    brand: { "@type": "Brand", name: siteConfig.name },
    ...(low !== null
      ? {
          offers: {
            "@type": "AggregateOffer",
            priceCurrency: siteConfig.currency,
            lowPrice: low,
            highPrice: Math.max(...prices),
            offerCount: prices.length,
            availability: `https://schema.org/${inStock ? "InStock" : "OutOfStock"}`,
            url: abs(`/product/${p.slug}`),
          },
        }
      : {}),
  };
}

export const storeLd = {
  "@context": "https://schema.org",
  "@type": "OnlineStore",
  name: siteConfig.name,
  url: siteConfig.url,
  logo: abs("/brand/05_favicons/favicon_192x192.png"),
  description: siteConfig.description,
  areaServed: "PK",
  ...(siteConfig.social.length ? { sameAs: siteConfig.social.map((s) => s.href) } : {}),
};
