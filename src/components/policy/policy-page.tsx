import Link from "next/link";
import { siteConfig } from "@/config/site";
import { cn } from "@/lib/utils";
import { waLink } from "@/lib/whatsapp";

export type PolicySection = { title: string; body: React.ReactNode };

const pages = [
  { href: "/delivery-returns", label: "Delivery & Returns" },
  { href: "/privacy", label: "Privacy" },
  { href: "/terms", label: "Terms" },
];

/** One policy: short sections, and a WhatsApp link for whatever it doesn't answer. */
export function PolicyPage({ href, title, intro, sections }: { href: string; title: string; intro: string; sections: PolicySection[] }) {
  const chat = waLink(siteConfig.contact.whatsapp, "Hi STICKSTORE! I have a question about an order.");
  return (
    <div className="container-x pb-24 pt-10 md:pb-32 md:pt-14">
      <nav aria-label="Policies" className="flex flex-wrap gap-2">
        {pages.map((p) => (
          <Link
            key={p.href}
            href={p.href}
            aria-current={p.href === href ? "page" : undefined}
            className={cn(
              "inline-flex min-h-11 items-center rounded-full border-2 border-ink px-4 font-display text-sm font-bold transition-colors",
              p.href === href ? "bg-ink text-card" : "bg-card hover:bg-ink hover:text-card",
            )}
          >
            {p.label}
          </Link>
        ))}
      </nav>
      <h1 className="mt-10 max-w-4xl text-[clamp(2.6rem,8vw,6.5rem)] font-black leading-[0.9] tracking-[-0.045em]">{title}</h1>
      <p className="mt-6 max-w-2xl text-base leading-relaxed text-ink-soft md:text-lg">{intro}</p>
      <div className="mt-12 border-t-2 border-ink md:mt-16">
        {sections.map((s) => (
          <section key={s.title} className="grid gap-3 border-b border-line py-7 md:grid-cols-12 md:gap-8 md:py-9">
            <h2 className="text-xl font-black md:col-span-4 md:text-2xl">{s.title}</h2>
            <div className="max-w-2xl space-y-3 text-base leading-relaxed text-ink-soft md:col-span-8 [&_strong]:text-ink [&_ul]:list-disc [&_ul]:space-y-1.5 [&_ul]:pl-5">
              {s.body}
            </div>
          </section>
        ))}
      </div>
      {chat && (
        <p className="mt-10 text-base">
          Something not covered here?{" "}
          <a href={chat} target="_blank" rel="noopener noreferrer" className="font-bold text-peel underline underline-offset-4">
            Ask us on WhatsApp
          </a>
          , {siteConfig.contact.whatsapp}.
        </p>
      )}
    </div>
  );
}
