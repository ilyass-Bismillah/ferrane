# Halfwave

An electronics shop that delivers to 35 countries. Choose a country and the currency, the delivery cost and the plug in the box follow. Halfwave and its products are invented; the code is a complete store with a catalogue, cart, checkout, accounts and an admin area.

**Stack:** Next.js 16 (App Router, Cache Components), React 19, TypeScript, Supabase (Postgres and Auth), Tailwind CSS 4, shadcn/ui, Motion, Zod.

## What it does

- **Shop:** search in names and specs, filters kept in the URL, a finish picker on each product.
- **Countries:** prices in USD, EUR or GBP, four delivery zones, and a type A, C, G or I plug.
- **Compare:** up to three products side by side, at an address you can share.
- **Cart and checkout:** works without an account. The address form asks for what each country needs. Prices and stock are checked again when the order is placed.
- **Accounts:** sign up, sign in, password reset, order history.
- **Admin:** confirm, ship, deliver or cancel orders; create and edit products with a photo preview.

The products are invented, but the photos are real ones from Unsplash, and they show other companies' products. Fine for a portfolio; use your own photos before you sell anything. Each finish has its own photos, up to six.

## Try it without Supabase

You need Node 22 or later.

```bash
npm install
npm run demo
```

Open <http://localhost:3000>. To see the admin area, sign in as `admin@halfwave.test` with the password `demo-admin`, then go to `/admin`. Password reset links appear in the terminal.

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
src/lib          shared rules: validation, money, countries, delivery, photo sources
src/config       brand name, contact details, default country, low-stock level
supabase         schema, access rules, database functions, sample data
scripts/demo     local stand-in for Supabase, used by `npm run demo`
tests            database and library tests
```

### How a country sets the price

1. Each finish stores its own price in all three currencies. Nothing is converted, so prices stay round and do not move with exchange rates.
2. Pages are prerendered with all three prices. A small inline script picks the country before the first paint, from the last choice or the browser's region, and CSS shows the matching price.
3. At checkout the database looks up the country itself and works out the currency, the delivery fee and the plug.

### From cart to order

1. The browser stores only finish ids and quantities. `/api/cart` returns the current names, prices and stock.
2. Checkout validates the form with the same Zod schema in the browser and on the server.
3. The server action calls `place_order`, a Postgres function. In one transaction it locks the stock rows, prices the order, takes the stock and writes the order. If the total differs from the one on screen, it refuses and the customer sees the new total first.
4. If something sold out, nothing is written and the customer sees how many are left.
5. The customer lands on `/order/<token>`. The random token lets guests open their order without an account.

### Decisions and their cost

| Decision | Why | Cost |
| --- | --- | --- |
| Orders are priced inside Postgres | A changed request cannot set its own price, and two customers cannot buy the last unit | Some business logic lives in SQL |
| Prices are set per currency | Round prices that only change when you change them | Three prices to fill in for each finish |
| The country is applied in the browser | Pages stay static and load fast everywhere | Each price is in the HTML three times |
| Each checkout carries an idempotency key | A double click or a retry creates one order | One extra unique column |
| Order lines copy the name, price, finish and plug | Old orders stay correct when a product changes | Some duplicated data |
| The catalogue is one cached entry, filtered in memory | Filters need no database queries | Needs paging in the database beyond a few hundred products |
| Admin stock edits are saved as a difference | A sale made while the form is open is not overwritten | The form must send the stock it started from |
| Access is checked in pages, actions and the database | Missing one check does not expose data | The rule is written more than once |

## Make it yours

- `src/config/store.ts`: name, tagline, headline, contact details, default country. Set `isDemo` to `false` to remove the portfolio notices.
- `src/app/globals.css`: colours, corner radius, fonts.
- `supabase/seed.sql`: products, finishes, countries, delivery zones and fees.
- Photos: paste links in the admin form or in `supabase/seed.sql`. Links can point to Unsplash or to a public Supabase Storage bucket. Other hosts go in `src/lib/photos.ts`.

## Checks

```bash
npm test
npm run typecheck
npm run lint
```

The database tests run the real migration in an in-process Postgres (PGlite), so they need no Supabase project.

## Photo credits

Photos are used under the [Unsplash License](https://unsplash.com/license).

| Product | Photographer |
| --- | --- |
| Arc | [C D-X](https://unsplash.com/@cdx2) |
| Arc Studio | [Hazel Z](https://unsplash.com/@hazelz) |
| Pip, sign-in page | [Yasin Hasan](https://unsplash.com/@yasin) |
| Pip Stem | [Vinit Vispute](https://unsplash.com/@creativemomentsphotography09) |
| Drum | [Jonas Jacobsson](https://unsplash.com/@jonasjacobsson) |
| Pebble | [Nicolas J Leclercq](https://unsplash.com/@nicolasjleclercq) |
| Row 75 | [Stefen Tan](https://unsplash.com/@stefentan) |
| Row Retro | [Bruce](https://unsplash.com/@huhexian) |
| Glide | [Shagal Sajid](https://unsplash.com/@shagal_sajid) |
| Glide Mesh | [maar gaming](https://unsplash.com/@maargaming) |
| Field 27 | [Rohit](https://unsplash.com/@romiem) |
| Field 34 | [Mediamodifier](https://unsplash.com/@mediamodifier) |
| Peer | [giuse](https://unsplash.com/@giusedr) |
| Brick 67 | [Andrey Matveev](https://unsplash.com/@zelebb) |
| Brick 20 | [Markus Winkler](https://unsplash.com/@markuswinkler) |
| Slab | [gomi](https://unsplash.com/@gomi_design) |
| Junction | [Lasse Jensen](https://unsplash.com/@maybejensen) |
| Cord | [Lucian Alexe](https://unsplash.com/@lucian_alexe) |

## Not included

- Online payment. Orders are recorded but nobody is charged. Stripe Checkout would fit between placing the order and confirming it.
- Taxes and import duties. They differ by country and need a tax service or an accountant.
- Order emails. Staff see new orders in the admin area.
- Rate limiting or a captcha on guest checkout. Add one before taking real orders, since each order reserves stock.
