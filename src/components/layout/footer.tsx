import Link from "next/link";
import { siteConfig } from "@/config/site";
import { getCategories } from "@/lib/catalog/queries";

export async function Footer() {
  const categories = await getCategories();
  const { contact, social } = siteConfig;

  return (
    <footer className="mt-auto bg-ink text-paper">
      <div className="container-x grid gap-12 pb-10 pt-16 md:grid-cols-12 md:pt-20">
        <div className="md:col-span-5">
          <p className="max-w-sm font-display text-3xl font-extrabold leading-[1.05] tracking-[-0.04em]">
            Printed, packed and sent out with a little too much tape.
          </p>
          <p className="mt-4 max-w-sm text-paper/60">Cash on delivery on every order.</p>
        </div>

        <nav aria-label="Shop" className="md:col-span-3">
          <h3 className="label mb-4 text-paper/50">Shop</h3>
          <ul className="space-y-2.5">
            <li><Link className="hover:text-sun" href="/shop">Everything</Link></li>
            {categories.map((c) => (
              <li key={c.id}>
                <Link className="hover:text-sun" href={`/category/${c.slug}`}>{c.name}</Link>
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-label="Help" className="md:col-span-2">
          <h3 className="label mb-4 text-paper/50">Help</h3>
          <ul className="space-y-2.5">
            <li><Link className="hover:text-sun" href="/about">About us</Link></li>
            <li><Link className="hover:text-sun" href="/contact">Contact</Link></li>
            {contact.email && <li><a className="hover:text-sun" href={`mailto:${contact.email}`}>{contact.email}</a></li>}
            {contact.phone && <li><a className="hover:text-sun" href={`tel:${contact.phone}`}>{contact.phone}</a></li>}
          </ul>
        </nav>

        {social.length > 0 && (
          <nav aria-label="Social" className="md:col-span-2">
            <h3 className="label mb-4 text-paper/50">Follow</h3>
            <ul className="space-y-2.5">
              {social.map((s) => (
                <li key={s.label}>
                  <a className="hover:text-sun" href={s.href} target="_blank" rel="noopener noreferrer">{s.label}</a>
                </li>
              ))}
            </ul>
          </nav>
        )}
      </div>

      <div className="container-x overflow-hidden">
        <p aria-hidden className="select-none font-display text-[22vw] font-extrabold leading-[0.78] tracking-[-0.07em] text-paper/[0.07] md:text-[17vw]">
          paper riot
        </p>
      </div>
      <div className="container-x flex flex-col gap-2 border-t border-paper/15 py-6 text-sm text-paper/50 sm:flex-row sm:justify-between">
        <p>© {siteConfig.name}. All rights reserved.</p>
        <p className="label">Posters · Keychains · Stickers · Coloring books</p>
      </div>
    </footer>
  );
}
