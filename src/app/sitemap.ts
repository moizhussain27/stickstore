import type { MetadataRoute } from "next";
import { siteConfig } from "@/config/site";
import { getCategories, getCollections, getProducts, isListed } from "@/lib/catalog/queries";

/** Every page we want on Google: fixed pages, categories, themes with designs, and products with their photo. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [categories, collections, products] = await Promise.all([getCategories(), getCollections(), getProducts()]);
  const listed = products.filter(isListed);
  const ids = new Set(listed.map((p) => p.id));
  const hasDesigns = (id: string) => collections.some((c) => (c.id === id || c.parentId === id) && c.productIds.some((p) => ids.has(p)));
  const page = (path: string, images?: string[]) => ({
    url: `${siteConfig.url}${path}`,
    ...(images?.length ? { images: images.map((i) => new URL(i, siteConfig.url).toString().replaceAll("&", "&amp;")) } : {}),
  });
  return [
    ...["", "/shop", "/customized", "/about", "/contact", "/delivery-returns", "/privacy", "/terms"].map((p) => page(p)),
    ...categories.filter((c) => listed.some((p) => p.categorySlug === c.slug)).map((c) => page(`/category/${c.slug}`)),
    ...collections.filter((c) => hasDesigns(c.id)).map((c) => page(`/collections/${c.slug}`)),
    ...listed.map((p) => page(`/product/${p.slug}`, p.images.slice(0, 1).map((i) => i.url))),
  ];
}
