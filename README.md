# Halfwave

An international electronics store. Pick a country and the currency, delivery and plug follow.

**Stack:** Next.js 16, React 19, TypeScript, Supabase, Tailwind CSS, shadcn/ui, Motion

## Features

- Search, filters and product comparison
- Prices in USD, EUR and GBP, delivery to 35 countries
- Guest checkout, accounts and order history
- Admin area for orders and products

## Try it

Needs Node 22 or later. No database setup.

```bash
npm install
npm run demo
```

Open <http://localhost:3000>. Admin: `admin@halfwave.test` / `demo-admin`

## Use Supabase

1. Copy `.env.example` to `.env.local` and add your keys.
2. Run the files in `supabase/migrations`, then `supabase/seed.sql`, in the SQL editor.
3. Add `http://localhost:3000/auth/callback**` to the Auth redirect URLs.
4. Run `npm run dev`.

## Note

A portfolio project. The brand is fictional and orders are not charged or shipped.

Photos from [Unsplash](https://unsplash.com): C D-X, Hazel Z, Yasin Hasan, Vinit Vispute, Jonas Jacobsson, Nicolas J Leclercq, Stefen Tan, Bruce, Shagal Sajid, maar gaming, Rohit, Mediamodifier, giuse, Andrey Matveev, Markus Winkler, gomi, Lasse Jensen, Lucian Alexe.
