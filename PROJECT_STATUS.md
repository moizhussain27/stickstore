# STICKSTORE — Project Status

**Official Store Name:** STICKSTORE
**Current phase:** Phase 5 (Admin Dashboard) complete, plus the scroll-driven homepage redesign — next: launch prep (Phase 6).
**Project root:** `C:\Users\MOIZ HUSSAIN\Downloads\stickstore` (branch `feature/scroll-homepage`)

## Official Brand Identity

- **Logo Package (`public/brand/`):** Horizontal logo (desktop header), standalone brand icon (mobile header & compact seals), stacked logo (footer, newsletter, about banner, 404, empty cart/checkout, order confirmation), official wordmark (footer display strip, mobile drawer, about intro), and official favicons (`src/app/favicon.ico` + PNG sizes).
- **Palette & Fonts:** Jet Black `#111111`, Peel Red-Orange `#E63E26`, Warm Off-White `#F6F5F0`, Crisp White `#FFFFFF`; `Montserrat` (headings) + `Inter` (body) + `JetBrains Mono` (prices/counts).

## Completed — Phases 1–3

- **Phase 1 (Foundation):** Next.js 16.5.1 (App Router, Turbopack, Cache Components), React 19.3, TypeScript, Tailwind CSS v4.3, Framer Motion 15, Supabase clients + `/admin/*` proxy, PostgreSQL migration (`supabase/migrations/20261214000000_init.sql`, order prefix `SS-`) with strict RLS and atomic `place_order` RPC, single-source seed (`supabase/seed.sql`, all prices `NULL`).
- **Phase 2 (Storefront):** Full Homepage (all 10 sections), `/shop` (search, category/offer filters, sort), `/category/[slug]` (6 categories), `/product/[slug]` (12 products with gallery, variant option pickers, live offer preview, related products), `/about`, and `/contact`.
- **Phase 3 (Shopping System):** Centralized Promotion Engine (`src/lib/promotions/engine.ts`) with 10 unit tests (`npm test`), `POST /api/cart/validate`, server-synced `CartProvider`, upgraded `CartDrawer`, and dedicated `/cart` page clearly displaying Purchased Items, Unlocked Free Items, and next-tier nudges.

## Completed — Phase 4 (Checkout & Orders)

- **Shared Validation Schema (`src/lib/checkout/schema.ts`):** Zod schemas for Full Name, Phone, optional separate WhatsApp toggle + validation, optional Email, Complete Address, City, optional Postal Code, and Order Notes.
- **Authoritative Order Creation (`POST /api/orders`, `src/app/api/orders/route.ts`):**
  - Accepts only `{ customer, items: [{ variantId, quantity }] }`, re-validates prices/offers/stock on the server via `validateCartOnServer`, refuses unpriced/out-of-stock orders (`422`) and missing Supabase config (`503`), executes atomic `place_order` RPC via `server-only` service-role client, maps concurrent stock exhaustion to `409`, invalidates `catalog` cache immediately, and returns a signed receipt URL.
- **Mobile-Friendly COD Checkout (`/checkout`, `src/components/checkout/checkout-view.tsx`):**
  - React Hook Form + Zod validation, conditional WhatsApp field, Cash on Delivery payment block, and sticky server-validated Order Summary clearly showing Purchased Items, Unlocked Free Items (`FREE ×N`), and custom-print WhatsApp notice.
  - Wired from both `CartDrawer` and `/cart`.
- **Secure Order Confirmation (`/order/[orderNumber]`, `src/lib/checkout/token.ts`):**
  - Verifies HMAC-SHA256 confirmation token (`timingSafeEqual`) before reading order PII via service role; refuses unauthorized order-number guessing with a clean `Protected Order Receipt` view.
  - Displays order number (`SS-...`), itemized paid & free items, COD total, delivery summary, and 1-tap WhatsApp artwork prompt when customizable items were ordered.

## Completed — Homepage redesign (scroll-driven)

- `src/app/(store)/page.tsx` composes data-driven sections from `src/components/home/`: `HeroScene` (sticky stage, card → full-bleed), `BrandIntro` (word-scrub reveal), `CategoryJourney` (horizontal scroll on desktop, swipe carousel on touch, grid with reduced motion), `OffersStack` (sticky stacking tickets), `FeaturedCollage` (parallax columns + clip reveals), `BestsellerIndex` (cursor preview), `WhyUs`, `Testimonials` (renders only when `src/config/home.ts → testimonials` has genuine entries), `FinalCta` (circle wipe).
- Motion: GSAP + ScrollTrigger via `src/lib/motion/gsap.ts` (`MQ.scene` / `MQ.motion`), mirrored by the Tailwind `scene:` custom variant in `globals.css`. Pinned scenes use CSS `position: sticky` with CSS-defined heights (no pin-spacers → no CLS, native scrolling). Reduced motion = static layouts.
- Category "formats" chips derive from catalogue data (`src/lib/catalog/formats.ts`); editorial copy lives in `src/config/home.ts`.

## Completed — Phase 5 (Admin Dashboard)

- **Database (`supabase/migrations/20261216000000_admin.sql`)** — run once in Supabase SQL Editor:
  - `admin_set_order_status(order_id, status)`: atomic status change; cancelling restores tracked stock, re-opening a cancelled order re-reserves it (fails if insufficient).
  - `admin_dashboard_stats()`: totals, revenue (excl. cancelled), 30-day numbers, status breakdown. Both check `is_admin()`.
- **Auth:** `/admin/login` (server action `signIn` → Supabase password auth + `public.admins` check). `src/lib/admin/auth.ts` → `getAdmin()` / `requireAdmin()` (pages) / `assertAdmin()` (actions), deduped with React `cache()`. Proxy is the first gate; every page + action re-checks; RLS is the third layer. Admin never uses the service-role key.
- **Shell:** `src/app/admin/(dashboard)/layout.tsx` — static nav (active link streams in), session-dependent content behind `<Suspense>` (Cache Components rule). Mobile-friendly.
- **Pages:** `/admin` (stats, status bar, recent orders, products without price, low stock) · `/admin/orders` (search order #/name/phone, status tabs, pagination) · `/admin/orders/[id]` (items paid/free/custom, totals, status update, WhatsApp + call buttons) · `/admin/products` (+ `/new`, `/[id]`: details, pricing, offer group, visibility; variants/prices/stock editor; photo upload/reorder/caption/delete to `product-images`; delete → archive automatically when the product has orders) · `/admin/categories` (create/edit/hide/delete, image upload) · `/admin/promotions` (create/edit/pause/delete, schedule, eligible products — only products with an offer group) · `/admin/settings` (shipping fee, free-shipping threshold; contact links shown read-only from env).
- **Mutations:** server actions in `src/app/admin/actions/*`, Zod-validated, friendly DB error messages (`src/lib/admin/action.ts`), `updateTag("catalog")` so the storefront updates immediately. Image uploads: one file per request, JPG/PNG/WebP/AVIF ≤ 5 MB (`experimental.serverActions.bodySizeLimit = "6mb"`).

## Completed — Print sizes (A4 / A5)

- Product page: offer quick-pick buttons replaced by a size selector (any variant option named "Size"; dimensions from `src/lib/catalog/sizes.ts`), with a live "A4 · Buy N → Get F FREE (T total delivered)" message using `calculateBestFreeUnits`.
- Promotion engine: offers bucket per product **and size** (`offerGroupFor` → e.g. `poster:a4`), so A4 only unlocks A4 and A5 only unlocks A5; next-tier hints name the size. 19 engine tests.
- Data (`supabase/migrations/20261217000000_poster_sizes.sql`, applied Dec 16 2026; backup in `Downloads/stickstore-backup-posters-2026-12-16.json`): the 6 design posters now have A4 (Rs 300) + A5 (Rs 150) variants, promo group `poster`, names without "— A4".

## Completed — Mix & match offers, WhatsApp, themes, product page (Dec 2026)

- **Mix & match** (`engine.ts` → `splitMixAndMatch`): every design of the same offer group (type + size: `poster:a4`, `poster:a5`, `wanted`, `hexagon`, `keychain`, `custom-a4/a5`) pools together; the customer picks every item, the fewest paid items covering the rest are charged and the cheapest items are free (any 2 → pay 1, any 30 → pay 10, any 65 → pay 20). Generic A4/A5 Poster products joined the `poster` group (backup `Downloads/stickstore-backup-generic-posters-2026-12-16.json`). Bag/cart/checkout wording + "Pick designs" nudges updated. 30 engine tests.
- **Product page:** hover magnifier (2.2×, follows cursor, mouse only), **Buy Now** (adds to bag → `/checkout`), real live viewer count via Supabase Realtime Presence (`live-viewers.tsx`, shown when ≥2 people), real recent-orders toast bottom-left every 10–15 s (`recent-order-toast.tsx` ← `/api/recent-orders` ← `src/lib/orders/recent.ts`; first name + city + product only, disclosed at checkout; never invented).
- **WhatsApp:** floating click-to-chat button (needs `NEXT_PUBLIC_WHATSAPP_NUMBER`), "Confirm on WhatsApp" button on the order confirmation page, and automatic confirmation via the official Cloud API (`src/lib/whatsapp-cloud.ts`, sent with `after()` from `POST /api/orders`; off until `WHATSAPP_CLOUD_TOKEN` + `WHATSAPP_PHONE_NUMBER_ID` are set; template `order_confirmation` with {{1}} name, {{2}} order number, {{3}} total).
- **Themes / collections** (`supabase/migrations/20261218000000_collections.sql` — run in SQL Editor): `collections` (parent/child) + `product_collections`; seeds Cars, Anime (Dragon Ball, Naruto, One Piece, Jujutsu Kaisen, Isekai), Sports and tags the Dragon Ball designs. Storefront: header "Themes" dropdown + mobile menu, `/collections/[slug]`. Admin: Themes page + theme checkboxes on each product. Everything hides itself until the SQL has run.
- Fixed a pre-existing hydration mismatch on the header bag count (`src/lib/use-hydrated.ts`).

## Known data issues (Dec 2026)

- Taglines/descriptions of the 6 design posters still mention "A4" — update them in Admin → Products.

- 11 product images point to `/assets/aistudio/*.jpg`, which don't exist in this project → blank images for 12 products. Upload real photos in Admin → Products → Photos and delete the broken entries.

## Next Up — Phase 6 (Launch prep)

1. Deploy (e.g. Vercel) with the same env vars as `.env.local`; set `NEXT_PUBLIC_SITE_URL` to the real domain.
2. Fill contact/social env vars (WhatsApp, phone, Instagram/TikTok/Facebook).
3. Replace placeholder/missing product photography; add a higher-resolution hero photo.
4. Shipping & returns policy pages; end-to-end test order on the live site.
