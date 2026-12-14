import { ButtonLink } from "@/components/ui/button";
import { Starburst } from "@/components/ui/stickers";

export default function NotFound() {
  return (
    <main className="container-x flex min-h-[70dvh] flex-col items-center justify-center py-24 text-center">
      <Starburst top="404" bottom="NOT HERE" className="w-36 -rotate-12" />
      <h1 className="mt-8 text-[clamp(2.6rem,6vw,4.5rem)] font-extrabold">This page fell off the wall.</h1>
      <p className="mt-4 max-w-md text-lg text-ink-soft">It might have moved, or it never existed. Let&apos;s get you back to the good stuff.</p>
      <ButtonLink href="/" className="mt-8" size="lg">
        Back to home
      </ButtonLink>
    </main>
  );
}
