import { BrandMark } from "@/components/layout/logo";
import { ButtonLink } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main className="container-x flex min-h-[75dvh] flex-col items-center justify-center py-24 text-center">
      <BrandMark variant="stacked" tone="light" alt="STICKSTORE" className="h-28 w-auto" />
      <p className="label mt-8 text-peel">404 — Page not found</p>
      <h1 className="mt-3 text-[clamp(2.2rem,5.5vw,4rem)] font-black">This page peeled off the wall.</h1>
      <p className="mt-4 max-w-md text-base leading-relaxed text-ink-soft">
        The link might be outdated or moved. Head back to the STICKSTORE catalogue to find what you&apos;re looking for.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <ButtonLink href="/" size="lg">
          Back to Home
        </ButtonLink>
        <ButtonLink href="/shop" size="lg" variant="outline">
          Browse Shop
        </ButtonLink>
      </div>
    </main>
  );
}
