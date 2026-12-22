import type { Metadata } from "next";
import { Suspense } from "react";
import { Studio, type StudioProduct } from "@/components/studio/studio";
import { getActivePromotions, getProducts } from "@/lib/catalog/queries";
import { PRINT_SHAPES } from "@/lib/studio/config";

export const metadata: Metadata = {
  title: "Custom Posters & Keychains from Your Photo",
  alternates: { canonical: "/customized" },
  description: "Customize your own poster, quote, typography, wanted poster or keychain card — live 3D preview, Cash on Delivery across Pakistan.",
};

export default async function StudioPage() {
  const [products, promotions] = await Promise.all([getProducts(), getActivePromotions()]);
  const studioProducts: StudioProduct[] = products
    .filter((p) => p.isCustomizable && PRINT_SHAPES[p.slug])
    .map((p) => ({
      id: p.id,
      slug: p.slug,
      name: p.name,
      basePrice: p.basePrice,
      imageUrl: p.images[0]?.url ?? null,
      variants: p.variants.map((v) => ({ id: v.id, name: v.name, options: v.options, price: v.price, trackStock: v.trackStock, stock: v.stock })),
      offers: promotions.filter((pr) => pr.productIds.includes(p.id)).map((pr) => pr.name),
    }));

  return (
    <Suspense fallback={<StudioSkeleton />}>
      <Studio products={studioProducts} />
    </Suspense>
  );
}

function StudioSkeleton() {
  return (
    <div className="bg-[#0b0b0c] text-white">
      <div className="container-x pb-24 pt-12">
        <p className="font-mono text-[0.7rem] uppercase tracking-[0.3em] text-peel">Customized</p>
        <p className="mt-3 font-display text-[clamp(2.2rem,5.4vw,4.6rem)] font-black leading-[0.92]">Design it.</p>
        <div className="mt-10 grid gap-6 lg:grid-cols-[360px_1fr]">
          <div className="h-96 animate-pulse rounded-3xl bg-white/[0.04]" />
          <div className="h-[60vh] animate-pulse rounded-3xl bg-white/[0.04]" />
        </div>
      </div>
    </div>
  );
}
