# Star Nation Cosmetics — المتجر الإلكتروني

Online store for Star Nation Cosmetics with a single admin back office.
Retail customers buy normally (cash on delivery); traders send their cart as a **wholesale quote request**,
the admin prices each line and sends it back, and the trader accepts it to turn it into an order.

## Stack
- Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4
- Supabase (shared **Pingo** project, every table prefixed `sn_`): Postgres, Auth, Storage bucket `sn-media`, RLS
- Vercel deploys from `main`

## Shopping path
`/shop` choose department → `/shop/[dept]` choose brand (with sub-sections) → `/shop/[dept]/[brand]` products, prices, add to cart.

## Admin
`/admin` (only emails listed in `sn_admins`): dashboard, wholesale quotes (pricing), orders, products, brands,
departments & sections, banners, traders, settings. Admins sign in from `/account`.

## Database
`supabase/migrations/0001_star_nation.sql` (schema, RLS, RPCs) and `supabase/seed.sql` (departments, sections, settings, demo products).
Prices are always read from the database inside the RPCs (`sn_place_order`, `sn_submit_quote`, `sn_price_quote`, `sn_accept_quote`).

## Local
```bash
cp .env.example .env.local
npm install && npm run dev
```

Designed & built by [The Manager](https://themanager101.com/ar#top).
