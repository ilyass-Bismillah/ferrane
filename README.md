# Ferrane

A shop for hand-cut Moroccan zellige. Tiles are sold by the box, delivered by region and paid for in cash on delivery. Ferrane is a fictional brand; the code is a complete store with a catalogue, cart, checkout, accounts and an admin area.

**Stack:** Next.js 16 (App Router, Cache Components), React 19, TypeScript, Supabase (Postgres and Auth), Tailwind CSS 4, shadcn/ui, Motion, Zod.

## What it does

- **Shop:** search that ignores accents, filters kept in the URL, glaze picker on each product.
- **Wall calculator:** enter a wall size and a margin for cuts, get the number of boxes.
- **Cart and checkout:** works without an account. Prices and stock are checked again when the order is placed.
- **Accounts:** sign up, sign in, password reset, order history.
- **Admin:** confirm, ship, deliver or cancel orders; create and edit products with a live tile preview.

There are no product photos. Each tile is an SVG drawn from a pattern name and a list of colours, so a new glaze needs no image upload.

## Try it without Supabase

You need Node 22 or later.

```bash
npm install
npm run demo
```

Open <http://localhost:3000>. To see the admin area, sign in as `admin@ferrane.test` with the password `demo-admin`, then go to `/admin`. Password reset links appear in the terminal.

The app code is the same in both modes. In the demo it talks to a small local server (`scripts/demo`) that answers like Supabase and runs the real migration and access rules in an in-memory Postgres. Accounts, orders and edits are lost when you stop it. It is for trying the store on your own machine, not for hosting.

## Run it with Supabase

You need a [Supabase](https://supabase.com) project.

1. Install the packages:

   ```bash
   npm install
   ```

2. Copy `.env.example` to `.env.local` and fill in the project URL and the publishable key.

3. Create the database. Either open the Supabase SQL editor and run `supabase/migrations/20261216000000_init.sql`, then `supabase/seed.sql`, or use the CLI:

   ```bash
   npx supabase@latest login
   npx supabase@latest link
   npm run db:push
   ```

4. In Supabase, under **Authentication > URL Configuration**, set the Site URL to `http://localhost:3000` and add `http://localhost:3000/auth/callback**` to the redirect URLs.

5. Start the site:

   ```bash
   npm run dev
   ```

6. Sign up on the site, then make yourself an admin in the SQL editor:

   ```sql
   update public.profiles set role = 'admin'
   where id = (select id from auth.users where email = 'you@example.com');
   ```

   The admin area is at `/admin`.

Supabase's built-in mailer is meant for testing and may only deliver to members of your project team. Before strangers sign up, connect your own SMTP server in Supabase, or turn off email confirmation.

### Deploy to Vercel

Import the repository and set `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY` and `SITE_URL` (the public address) before the first build, because the build reads the catalogue. Then add the public address and its `/auth/callback**` path to the Supabase URL settings.

## How it is put together

```
src/app          routes: (store) for customers, admin for staff
src/components   interface
src/actions      writes: validate, check the user, call the database
src/data         reads: the only modules pages use to load data
src/lib          shared rules: validation, coverage, shipping, tile drawing
src/config       brand name, contact details, currency, low-stock level
supabase         schema, access rules, database functions, sample data
scripts/demo     local stand-in for Supabase, used by `npm run demo`
tests            database and library tests
```

### From cart to order

1. The browser stores only glaze ids and quantities. `/api/cart` returns the current names, prices and stock.
2. Checkout validates the form with the same Zod schema in the browser and on the server.
3. The server action calls `place_order`, a Postgres function. In one transaction it locks the stock rows, prices the order, takes the stock and writes the order.
4. If something sold out, nothing is written and the customer sees how many boxes are left.
5. The customer lands on `/order/<token>`. The random token lets guests open their order without an account.

### Decisions and their cost

| Decision | Why | Cost |
| --- | --- | --- |
| Orders are priced inside Postgres | A changed request cannot set its own price, and two customers cannot buy the last box | Some business logic lives in SQL |
| Each checkout carries an idempotency key | A double click or a retry creates one order | One extra unique column |
| Order lines copy the name, price and glaze | Old orders stay correct when a product changes | Some duplicated data |
| The catalogue is one cached entry, filtered in memory | Filters need no database queries | Needs paging in the database beyond a few hundred products |
| Admin stock edits are saved as a difference | A sale made while the form is open is not overwritten | The form must send the stock it started from |
| Access is checked in pages, actions and the database | Missing one check does not expose data | The rule is written more than once |

## Make it yours

- `src/config/store.ts`: name, tagline, contact details, currency.
- `src/app/globals.css`: colours, corner radius, fonts.
- `supabase/seed.sql`: products, glazes, delivery zones.
- `src/lib/tiles/render.ts`: tile patterns.

## Checks

```bash
npm test
npm run typecheck
npm run lint
```

The database tests run the real migration in an in-process Postgres (PGlite), so they need no Supabase project.

## Not included

- Online payment. Orders are cash on delivery.
- Order emails. Staff see new orders in the admin area.
- Rate limiting or a captcha on guest checkout. Add one before taking real orders, since each order reserves stock.
