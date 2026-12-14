# Paper Riot — Project Status

**Current phase:** Phase 1 complete — awaiting design direction approval before Phase 2.
**Project root:** `/home/antigravity/paper-riot`

## Completed — Phase 1 (Project Foundation)

- **Stack initialized:** Next.js 16.5.1 (App Router, Turbopack, Cache Components), React 19.3, TypeScript, Tailwind CSS v4.3, Framer Motion 15, Supabase (`@supabase/supabase-js`, `@supabase/ssr`), React Hook Form, Zod, Lucide React.
- **Brand & Design System (`src/app/globals.css`, `src/app/layout.tsx`):**
  - Identity: **Paper Riot** — tactile risograph/print-shop aesthetic on warm paper (`#f5f0e6`) with ink (`#17150f`), masking-tape/grain details, hard sticker offsets, and restrained print-ink accents (tomato `#ff4a1c`, sun `#ffc83a`, cobalt `#2a4bd7`).
  - Typography: `Bricolage Grotesque` (display), `Instrument Sans` (body), `JetBrains Mono` (labels/prices).
  - Product & hero photography generated in `public/images/` (11 assets).
- **Supabase & Database (`supabase/migrations/20261214000000_init.sql`, `supabase/seed.sql`):**
  - Tables: `admins`, `categories`, `products`, `product_variants`, `inventory`, `product_images`, `promotions`, `promotion_products`, `store_settings`, `customers`, `orders`, `order_items`.
  - Strict RLS policies (public read of active catalogue only; admin-only writes; orders/customers private).
  - Atomic `place_order(p_order, p_items)` RPC (service-role only) for stock locking/decrement + customer upsert + order creation.
  - Public `product-images` storage bucket with admin-only write policies.
  - Validated migration, seed, stock decrement, out-of-stock rejection, and `anon` RLS against PostgreSQL 17.
  - Single-source seed catalogue (`src/lib/catalog/seed-data.ts` -> `npm run db:seed-sql`) with all required categories, products, variants, and offers; all prices intentionally `NULL` until configured in Admin.
  - Clients & gate: `src/lib/supabase/{env,client,server,admin}.ts` + `src/proxy.ts` protecting `/admin/*`.
- **Application Shell & Design Preview:**
  - `src/components/layout/{header,footer,logo,cart-drawer}.tsx`
  - `src/components/home/{hero,category-grid,product-rail,offers-section,offer-tickets}.tsx`
  - `src/components/product/product-card.tsx`
  - `src/components/ui/{button,marquee,motion-provider,reveal,stickers}.tsx`
  - `src/app/(store)/{layout,page,loading,error}.tsx`, `src/app/not-found.tsx`
- **Verification:** `npm run lint` and `npm run build` pass with zero errors.

## Supabase Setup (when ready to connect)

1. Create a Supabase project and copy URL, Anon Key, and Service Role Key into `.env.local` (see `.env.example`).
2. Run `supabase/migrations/20261214000000_init.sql` in the SQL Editor, then run `supabase/seed.sql`.
3. Create an auth user in Supabase Auth and grant admin access:
   `insert into public.admins (user_id) values ('<your-auth-user-uuid>');`

## Next Up — Phase 2 (Storefront)

Waiting for user approval of the Phase 1 design direction, then:
1. Full Homepage (add Best Sellers, Mix Packs showcase, Customer Reviews, Social Gallery, Newsletter).
2. `/shop` page with search, category filter, and sorting.
3. `/category/[slug]` pages.
4. `/product/[slug]` detail pages (gallery, variant option pickers, quantity selector, stock badge, applicable offers breakdown, related products).
5. `/about` and `/contact` pages.
