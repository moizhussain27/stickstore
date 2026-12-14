# STICKSTORE — Project Status

**Official Store Name:** STICKSTORE
**Current phase:** Phase 3 (Shopping System & Promotion Engine) complete — ready for Phase 4 (Checkout & Orders).
**Project root:** `/home/antigravity/paper-riot`

## Official Brand Identity

- **Logo Package (`public/brand/`):** Horizontal logo (desktop header), standalone brand icon (mobile header & compact seals), stacked logo (footer, newsletter, about banner, 404, empty cart), official wordmark (footer display strip, mobile drawer, about intro), and official favicons (`src/app/favicon.ico` + PNG sizes).
- **Palette & Fonts:** Jet Black `#111111`, Peel Red-Orange `#E63E26`, Warm Off-White `#F6F5F0`, Crisp White `#FFFFFF`; `Montserrat` (headings) + `Inter` (body) + `JetBrains Mono` (prices/counts).

## Completed — Phase 1 (Project Foundation)

- Next.js 16.5.1 (App Router, Turbopack, Cache Components), React 19.3, TypeScript, Tailwind CSS v4.3, Framer Motion 15, Supabase (`@supabase/supabase-js`, `@supabase/ssr`), React Hook Form, Zod, Lucide React.
- PostgreSQL schema + RLS + atomic `place_order` RPC + `product-images` storage bucket (`supabase/migrations/20261214000000_init.sql`, order prefix `SS-`) and single-source seed (`src/lib/catalog/seed-data.ts` -> `supabase/seed.sql`, all prices `NULL`).
- Supabase clients (`src/lib/supabase/{env,client,server,admin}.ts`), `/admin/*` proxy (`src/proxy.ts`), cached catalogue queries (`src/lib/catalog/queries.ts`).

## Completed — Phase 2 (Storefront)

- Full Homepage (`/`) with all 10 sections, `/shop` (search, category/offer filters, sort), `/category/[slug]` (6 categories), `/product/[slug]` (12 products with gallery, variant pickers, live offer preview, related products), `/about`, and `/contact`.

## Completed — Phase 3 (Shopping System & Promotion Engine)

- **Centralized Promotion Engine (`src/lib/promotions/engine.ts`):**
  - Unbounded-knapsack DP computes optimal tier combination (`Buy 1 Get 1 Free`, `Buy 10 Get 20 Free`, `Buy 20 Get 45 Free`, plus any future admin-configured offers).
  - Strict per-product-type bucket isolation (`productId::promoGroup`): A4 never mixes with A5, Wanted never mixes with Hexagon, Keychains never unlock posters; Coloring Books, Mix Packs, and Sticker Packs are strictly excluded.
  - Combines variants of the same eligible product cleanly while allocating free items to the lowest-priced variant (prevents price arbitrage).
  - Validates tracked stock against total physical units (`paidQuantity + freeQuantity`) and blocks checkout when items are unpriced or out of stock.
  - Computes next-tier upsell hints (`Add N more to unlock Buy 10 Get 20 Free`).
  - Verified with 10 unit tests (`npm test` -> `src/lib/promotions/engine.test.mjs`).
- **Server-Side Pricing Validation (`src/lib/cart/server.ts`, `POST /api/cart/validate`):**
  - Accepts only `{ items: [{ variantId, quantity }] }`; never trusts frontend prices, discounts, or totals.
- **Shopping Cart UI (`src/components/cart/cart-context.tsx`, `src/components/layout/cart-drawer.tsx`, `/cart`):**
  - Persistent `localStorage` bag synced automatically with `POST /api/cart/validate`.
  - Clearly displays **Purchased Items**, **Unlocked Free Items** (with exact matching product/variant & applied offer), next-tier `+Add` nudges, and server-validated subtotal / offer savings / shipping / final total.

## Next Up — Phase 4 (Checkout & Orders)

1. Mobile-friendly Cash on Delivery `/checkout` page (Full Name, Phone, optional WhatsApp if different, optional Email, Complete Address, City, Postal Code, Order Notes) validated with React Hook Form + Zod.
2. Authoritative server action / `POST /api/orders` that re-runs `validateCartOnServer`, enforces stock/pricing, calls `place_order(p_order, p_items)` via service role, and returns a signed/verifiable order confirmation token.
3. Order confirmation page (`/order/[orderNumber]`) showing order number (`SS-...`), itemized purchased + free items, COD total, and custom-artwork WhatsApp instructions.
