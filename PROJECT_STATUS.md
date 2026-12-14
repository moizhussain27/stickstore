# STICKSTORE — Project Status

**Official Store Name:** STICKSTORE
**Current phase:** Phase 4 (Checkout & Orders) complete — ready for Phase 5 (Admin Dashboard).
**Project root:** `/home/antigravity/paper-riot`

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

## Next Up — Phase 5 (Admin Dashboard)

1. Supabase Auth admin login (`/admin/login`) + strict server-side `is_admin()` verification across every admin route and server action.
2. Admin shell (`/admin`) with basic sales analytics (total orders, revenue, status breakdown, recent orders).
3. Product management (add/edit/delete products, configure prices, upload/delete images to `product-images` bucket, manage variants & stock).
4. Category management & Promotion management (create/edit/activate/deactivate offers and assign eligible products).
5. Order management (list, search by order # / phone / customer, filter by status, view full paid+free order items, update order status across Pending / Confirmed / Processing / Shipped / Delivered / Cancelled).
