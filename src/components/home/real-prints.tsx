import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { LazyVideo } from "@/components/ui/lazy-video";

const shelves = [
  { video: "home-wall", label: "A wall covered in our posters", title: "Posters", text: "Anime, cars, football, heroes.", href: "/category/posters" },
  { video: "home-keychains", label: "Our PVC cards and keychains in hand", title: "Keychains & cards", text: "Real PVC, printed on both sides.", href: "/category/keychains-pvc-cards" },
];

/** Our own prints on film: one banner (wide on computers, tall on phones), then posters and keychains. */
export function RealPrints() {
  return (
    <section aria-labelledby="real-title" className="container-x pb-6 pt-20 md:pt-28">
      <div className="relative">
        <LazyVideo name="home-banner-wide" label="Our posters, cards and keychains up close" width={1440} height={800} className="aspect-[9/5] rounded-3xl max-sm:hidden" />
        <LazyVideo name="home-posters" label="Our posters up close" width={720} height={900} className="aspect-[4/5] rounded-3xl sm:hidden" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 rounded-b-3xl bg-gradient-to-t from-black/80 to-transparent p-5 pt-28 text-card sm:p-9 sm:pt-40">
          <h2 id="real-title" className="text-[clamp(2.2rem,6vw,5rem)] font-black">This is what you get.</h2>
          <p className="mt-2 text-sm sm:text-base">Sharp lines, deep colour, glossy finish.</p>
        </div>
      </div>
      <ul className="mt-3 grid gap-3 sm:mt-3.5 sm:grid-cols-2 sm:gap-3.5">
        {shelves.map((s) => (
          <li key={s.video} className="group relative">
            <LazyVideo name={s.video} label={s.label} width={720} height={900} className="aspect-square rounded-3xl sm:aspect-[4/5] lg:aspect-[5/4]" />
            <Link
              href={s.href}
              className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 rounded-b-3xl bg-gradient-to-t from-black/85 to-transparent p-5 pt-28 text-card sm:p-7 sm:pt-32"
            >
              <span>
                <span className="block font-display text-[1.8rem] font-black leading-none tracking-tight sm:text-[2.2rem]">{s.title}</span>
                <span className="mt-2 block text-sm">{s.text}</span>
              </span>
              <span aria-hidden className="grid size-11 shrink-0 place-items-center rounded-full bg-card text-ink transition-transform duration-300 group-hover:rotate-45">
                <ArrowUpRight className="size-5" />
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
