# NovaCart

An online shop with a catalogue, bag, wishlist, demo checkout, order tracking and a store admin that manages stock.

**Live demo:** https://novacart-liard.vercel.app

This is a portfolio project. **Payment is simulated:** no card details are requested, nothing is charged and nothing is shipped. Product names are invented and photos are stock images from [Unsplash](https://unsplash.com/license).

## Features

- Search, categories, stock and price filters that live in the page address
- Bag drawer and page with quantity limits tied to real stock, and a free-delivery meter
- Demo checkout with an approved and a declined card, so both outcomes can be shown
- Order history with a progress tracker and one-press reordering, without an account
- Store admin: sales overview, order desk, inventory with low-stock warnings, and product management
- Cancelling an order returns its items to stock

## Stack

Next.js 16 (App Router, static export), TypeScript, Tailwind CSS 4, Framer Motion, Lucide, Supabase (optional), Playwright.

## Run it locally

Needs Node.js 20.9 or later.

```zsh
git clone https://github.com/Hakuri-Kenzo/novacart.git
cd novacart
npm install
npm run dev
```

Open http://localhost:3000. No environment variables are needed: the demo keeps its data in your browser.

On a laptop with 8 GB of memory, run one project's dev server at a time.

| Command | What it does |
| --- | --- |
| `npm run dev` | Development server |
| `npm run check` | Lint, type check and production build |
| `npm run preview` | Serve the finished build from `out/` |
| `npm test` | Browser tests against the build (first time: `npx playwright install chromium`) |
| `npm run seed:sql` | Rebuild `supabase/seed.sql` from the sample data |

## How it is organised

```
src/app          pages
src/components   interface, with admin/ and shared ui/
src/lib          data layer, shop rules, forms, sample data
supabase         schema, order functions, access rules and seed data
tests            browser tests
```

Prices are stored in cents so totals never pick up rounding errors. With Supabase connected, checkout calls one database function, `place_order`, which re-reads prices and stock inside a transaction with row locks. A tampered browser cannot change what an order costs, and the last item sells once.

## Connect Supabase (optional)

Demo mode needs no backend. To share data between visitors and require staff to sign in:

1. Create a free project at [supabase.com](https://supabase.com).
2. In the SQL editor, run `supabase/migrations/0001_schema.sql`, then `supabase/seed.sql`.
3. Under Authentication, turn off public sign-ups, then add a user for yourself.
4. Make that user staff by running this with the user's ID:
   ```sql
   insert into public.staff (user_id) values ('PASTE-USER-ID');
   ```
5. Copy `.env.example` to `.env.local` and add the project URL and the **publishable (anon)** key. Never use the secret or `service_role` key in this app.
6. For the live site, add the same two variables in Vercel under Settings, Environment Variables, then redeploy.

Visitors can only read visible products and place orders through `place_order`. Reading orders, changing stock and editing products require an account in the `staff` table, enforced by row level security.

## Deploy

The build is a folder of static files (`out/`), so any static host works.

- **Vercel (used for the live demo):** import the repository. `vercel.json` sets the framework and security headers. Every push to `main` redeploys.
- **Netlify:** build command `npm run build`, publish directory `out`.
- **Cloudflare Pages:** build command `npm run build`, output directory `out`.
- **GitHub Pages:** set `NEXT_PUBLIC_BASE_PATH=/novacart` when building, then publish `out`.

Vercel's free Hobby plan is for personal, non-commercial use. A site built for a paying client needs a paid Vercel plan or another host. Free Supabase projects pause after a period without activity and can be resumed from the dashboard.

## Limits of the demo

- In demo mode each visitor has their own copy of the shop, including its stock.
- There is no real payment. To take money, add a provider such as Stripe behind a server function. Static hosting alone is not enough for that.
- With Supabase connected, visitors see their orders as placed. Later status changes are visible to staff only, because visitors have no account to read them with.
- Product photos are added by link.

## Look after it

- Update packages monthly with `npm outdated` and `npm update`, then run `npm run check && npm test`.
- Keep TypeScript on 6.0 until `eslint-config-next` supports 7.
- Sample products live in `src/lib/seed.ts`. Run `npm run seed:sql` after changing them.
- Delivery price and the free-delivery threshold are in `src/lib/shop.ts` and, for Supabase, in `place_order`. Change both together.
