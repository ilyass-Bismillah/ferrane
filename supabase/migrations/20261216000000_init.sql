-- Halfwave: schema, access rules and order functions.
-- Money is stored as integer cents. Prices are set per currency instead of being
-- converted, so every market sees a price someone chose.

create schema if not exists private;

-- ---------------------------------------------------------------------------
-- Types
-- ---------------------------------------------------------------------------

create type public.user_role as enum ('customer', 'admin');

create type public.order_status as enum (
  'pending', 'confirmed', 'shipped', 'delivered', 'cancelled'
);

create type public.currency as enum ('USD', 'EUR', 'GBP');

-- Two-pin plugs, named by their international type letter.
create type public.plug_type as enum ('A', 'C', 'G', 'I');

create type public.color_family as enum (
  'black', 'white', 'grey', 'blue', 'green', 'red', 'yellow'
);

-- ---------------------------------------------------------------------------
-- Tables
-- ---------------------------------------------------------------------------

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null default '' check (char_length(full_name) <= 120),
  phone text not null default '' check (char_length(phone) <= 30),
  role public.user_role not null default 'customer',
  created_at timestamptz not null default now()
);

create table public.collections (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name text not null,
  description text not null default '',
  position int not null default 0
);

create table public.products (
  id uuid primary key default gen_random_uuid(),
  collection_id uuid not null references public.collections (id) on delete restrict,
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name text not null check (char_length(name) between 2 and 80),
  summary text not null check (char_length(summary) between 2 and 80),
  description text not null default '',
  -- Ordered list of {label, value}. Shared labels line up on the compare page.
  specs jsonb not null default '[]' check (jsonb_typeof(specs) = 'array'),
  -- Plugs into the wall, so it ships with the plug of the delivery country.
  has_plug boolean not null default false,
  is_active boolean not null default true,
  is_featured boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.product_variants (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products (id) on delete cascade,
  sku text not null unique check (char_length(sku) between 3 and 40),
  name text not null check (char_length(name) between 2 and 60),
  color_family public.color_family not null,
  -- The small colour dot in lists and pickers.
  swatch text not null check (swatch ~ '^#[0-9a-f]{6}$'),
  -- Addresses of this finish's photos. The first one stands for it everywhere.
  photos text[] not null check (
    cardinality(photos) between 1 and 6 and array_position(photos, null) is null
  ),
  -- {"USD": 100, "EUR": 100, "GBP": 100}
  prices jsonb not null check (
    coalesce((prices ->> 'USD')::int, 0) > 0
    and coalesce((prices ->> 'EUR')::int, 0) > 0
    and coalesce((prices ->> 'GBP')::int, 0) > 0
  ),
  stock int not null default 0 check (stock >= 0),
  position int not null default 0,
  is_active boolean not null default true
);

create table public.shipping_zones (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  fees jsonb not null check (
    coalesce((fees ->> 'USD')::int, -1) >= 0
    and coalesce((fees ->> 'EUR')::int, -1) >= 0
    and coalesce((fees ->> 'GBP')::int, -1) >= 0
  ),
  -- Subtotal from which delivery is free.
  free_over jsonb not null check (
    coalesce((free_over ->> 'USD')::int, 0) > 0
    and coalesce((free_over ->> 'EUR')::int, 0) > 0
    and coalesce((free_over ->> 'GBP')::int, 0) > 0
  ),
  eta_days text not null,
  position int not null default 0
);

-- The delivery country decides currency, delivery fee and plug.
create table public.countries (
  code text primary key check (code ~ '^[A-Z]{2}$'),
  name text not null unique,
  zone_id uuid not null references public.shipping_zones (id) on delete restrict,
  currency public.currency not null,
  plug public.plug_type not null,
  needs_region boolean not null default false,
  needs_postal_code boolean not null default true
);

create table public.orders (
  id uuid primary key default gen_random_uuid(),
  number bigint generated always as identity (start with 1001) unique,
  -- Unguessable handle for the confirmation page, so guests can open their order.
  access_token uuid not null unique default gen_random_uuid(),
  -- Sent by the client once per checkout attempt; makes retries harmless.
  idempotency_key uuid not null unique,
  user_id uuid references auth.users (id) on delete set null,
  status public.order_status not null default 'pending',
  full_name text not null check (char_length(full_name) between 2 and 120),
  email text not null check (email ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' and char_length(email) <= 200),
  phone text not null check (char_length(phone) between 6 and 30),
  address text not null check (char_length(address) between 5 and 300),
  city text not null check (char_length(city) between 2 and 80),
  region text not null default '' check (char_length(region) <= 80),
  postal_code text not null default '' check (char_length(postal_code) <= 16),
  country_code text not null,
  country_name text not null,
  note text not null default '' check (char_length(note) <= 500),
  currency public.currency not null,
  subtotal_cents int not null check (subtotal_cents >= 0),
  shipping_cents int not null check (shipping_cents >= 0),
  total_cents int generated always as (subtotal_cents + shipping_cents) stored,
  created_at timestamptz not null default now()
);

-- Line items copy what was sold, so later catalogue edits never rewrite history.
create table public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders (id) on delete cascade,
  variant_id uuid references public.product_variants (id) on delete set null,
  product_name text not null,
  variant_name text not null,
  sku text not null,
  photo text not null,
  -- Null when the product has no mains plug.
  plug public.plug_type,
  unit_price_cents int not null check (unit_price_cents > 0),
  quantity int not null check (quantity > 0)
);

create table public.order_events (
  id bigint generated always as identity primary key,
  order_id uuid not null references public.orders (id) on delete cascade,
  status public.order_status not null,
  created_at timestamptz not null default now()
);

create index products_collection_idx on public.products (collection_id);
create index countries_zone_idx on public.countries (zone_id);
create index variants_product_idx on public.product_variants (product_id, position);
create index orders_user_idx on public.orders (user_id, created_at desc);
create index orders_status_idx on public.orders (status, created_at desc);
create index order_items_order_idx on public.order_items (order_id);
create index order_items_variant_idx on public.order_items (variant_id);
create index order_events_order_idx on public.order_events (order_id, id);

-- ---------------------------------------------------------------------------
-- Identity
-- ---------------------------------------------------------------------------

-- Lives in `private` so it is not callable through the API. Security definer
-- avoids recursive RLS when policies on `profiles` use it.
create function private.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles
    where id = (select auth.uid()) and role = 'admin'
  );
$$;

create function private.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, left(coalesce(new.raw_user_meta_data ->> 'full_name', ''), 120));
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function private.handle_new_user();

-- ---------------------------------------------------------------------------
-- Orders
-- ---------------------------------------------------------------------------

-- The only way to create an order. Prices, shipping and stock are read here,
-- never taken from the caller. Everything happens in one transaction.
create function public.place_order(
  p_idempotency_key uuid,
  p_items jsonb,
  p_country text,
  p_full_name text,
  p_email text,
  p_phone text,
  p_address text,
  p_city text,
  p_region text default '',
  p_postal_code text default '',
  p_note text default '',
  -- What the customer was shown. The order is refused if it no longer matches.
  p_expected_total int default null
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_token uuid;
  v_order_id uuid;
  v_country public.countries;
  v_zone public.shipping_zones;
  v_line record;
  v_price int;
  v_subtotal bigint := 0;
  v_shipping int;
  v_found int := 0;
  v_wanted int;
begin
  if p_idempotency_key is null then
    raise exception 'INVALID_REQUEST';
  end if;

  -- Serialises double clicks and network retries of the same checkout.
  perform pg_advisory_xact_lock(hashtextextended(p_idempotency_key::text, 0));

  select access_token into v_token
  from public.orders where idempotency_key = p_idempotency_key;
  if found then
    return v_token;
  end if;

  if jsonb_typeof(p_items) is distinct from 'array' then
    raise exception 'INVALID_ITEMS';
  end if;
  if jsonb_array_length(p_items) not between 1 and 30 then
    raise exception 'INVALID_ITEMS';
  end if;

  select count(distinct i.variant_id) into v_wanted
  from jsonb_to_recordset(p_items) as i (variant_id uuid, quantity int);

  if v_wanted <> jsonb_array_length(p_items) or exists (
    select 1 from jsonb_to_recordset(p_items) as i (variant_id uuid, quantity int)
    where i.quantity is null or i.quantity not between 1 and 20
  ) then
    raise exception 'INVALID_ITEMS';
  end if;

  select * into v_country from public.countries where code = p_country;
  if not found then
    raise exception 'INVALID_COUNTRY';
  end if;
  if v_country.needs_region and trim(coalesce(p_region, '')) = '' then
    raise exception 'REGION_REQUIRED';
  end if;
  if v_country.needs_postal_code and trim(coalesce(p_postal_code, '')) = '' then
    raise exception 'POSTAL_CODE_REQUIRED';
  end if;
  select * into v_zone from public.shipping_zones where id = v_country.zone_id;

  insert into public.orders (
    idempotency_key, user_id, full_name, email, phone, address, city, region,
    postal_code, country_code, country_name, note, currency, subtotal_cents, shipping_cents
  ) values (
    p_idempotency_key, auth.uid(), trim(p_full_name), lower(trim(p_email)),
    trim(p_phone), trim(p_address), trim(p_city), trim(coalesce(p_region, '')),
    trim(coalesce(p_postal_code, '')), v_country.code, v_country.name,
    trim(coalesce(p_note, '')), v_country.currency, 0, 0
  )
  returning id, access_token into v_order_id, v_token;

  -- Rows are locked in id order so two carts sharing products cannot deadlock.
  for v_line in
    select v.id, v.sku, v.name as variant_name, v.photos[1] as photo, v.prices, v.stock,
           p.name as product_name, p.has_plug, i.quantity
    from jsonb_to_recordset(p_items) as i (variant_id uuid, quantity int)
    join public.product_variants v on v.id = i.variant_id
    join public.products p on p.id = v.product_id
    where v.is_active and p.is_active
    order by v.id
    for update of v
  loop
    if v_line.stock < v_line.quantity then
      raise exception 'INSUFFICIENT_STOCK'
        using detail = json_build_object(
          'product', v_line.product_name,
          'variant', v_line.variant_name,
          'available', v_line.stock
        )::text;
    end if;

    v_price := (v_line.prices ->> v_country.currency::text)::int;

    update public.product_variants
    set stock = stock - v_line.quantity
    where id = v_line.id;

    insert into public.order_items (
      order_id, variant_id, product_name, variant_name, sku, photo,
      plug, unit_price_cents, quantity
    ) values (
      v_order_id, v_line.id, v_line.product_name, v_line.variant_name, v_line.sku,
      v_line.photo,
      case when v_line.has_plug then v_country.plug end, v_price, v_line.quantity
    );

    v_subtotal := v_subtotal + v_price::bigint * v_line.quantity;
    v_found := v_found + 1;
  end loop;

  if v_found <> v_wanted then
    raise exception 'ITEM_UNAVAILABLE';
  end if;

  v_shipping := case
    when v_subtotal >= (v_zone.free_over ->> v_country.currency::text)::int then 0
    else (v_zone.fees ->> v_country.currency::text)::int
  end;

  if p_expected_total <> v_subtotal + v_shipping then
    raise exception 'TOTAL_CHANGED';
  end if;

  update public.orders
  set subtotal_cents = v_subtotal, shipping_cents = v_shipping
  where id = v_order_id;

  insert into public.order_events (order_id, status) values (v_order_id, 'pending');

  return v_token;
end;
$$;

-- Guest-safe read of a single order. Possession of the token is the permission.
create function public.get_order_by_token(p_token uuid)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select (to_jsonb(o) - 'id' - 'user_id' - 'idempotency_key') || jsonb_build_object(
    'order_items', (
      select jsonb_agg(
        to_jsonb(i) - 'order_id' - 'variant_id' order by i.product_name, i.variant_name
      )
      from public.order_items i where i.order_id = o.id
    ),
    'order_events', (
      select jsonb_agg(
        jsonb_build_object('status', e.status, 'created_at', e.created_at) order by e.id
      )
      from public.order_events e where e.order_id = o.id
    )
  )
  from public.orders o
  where o.access_token = p_token;
$$;

-- Moves an order along pending > confirmed > shipped > delivered. Cancelling is
-- possible until it ships, and puts the items back in stock.
create function public.set_order_status(p_order_id uuid, p_status public.order_status)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_current public.order_status;
begin
  if not private.is_admin() then
    raise exception 'FORBIDDEN' using errcode = '42501';
  end if;

  select status into v_current from public.orders where id = p_order_id for update;
  if not found then
    raise exception 'ORDER_NOT_FOUND';
  end if;

  if not (
    (v_current = 'pending' and p_status in ('confirmed', 'cancelled'))
    or (v_current = 'confirmed' and p_status in ('shipped', 'cancelled'))
    or (v_current = 'shipped' and p_status = 'delivered')
  ) then
    raise exception 'INVALID_TRANSITION';
  end if;

  update public.orders set status = p_status where id = p_order_id;
  insert into public.order_events (order_id, status) values (p_order_id, p_status);

  if p_status = 'cancelled' then
    -- Same lock order as place_order.
    perform 1 from public.product_variants v
    where v.id in (select i.variant_id from public.order_items i where i.order_id = p_order_id)
    order by v.id
    for update;

    update public.product_variants v
    set stock = v.stock + i.quantity
    from public.order_items i
    where i.order_id = p_order_id and i.variant_id = v.id;
  end if;
end;
$$;

-- ---------------------------------------------------------------------------
-- Catalogue editing
-- ---------------------------------------------------------------------------

-- Saves a product and its variants together. Runs with the caller's rights, so
-- the RLS policies below decide who may use it.
--
-- `stock_seen` is the stock the editor was looking at. Applying the difference
-- instead of the absolute number keeps sales that landed while the form was open.
create function public.save_product(p_product jsonb, p_variants jsonb)
returns uuid
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_id uuid := (p_product ->> 'id')::uuid;
  v_variant record;
begin
  if not private.is_admin() then
    raise exception 'FORBIDDEN' using errcode = '42501';
  end if;

  if jsonb_typeof(p_variants) is distinct from 'array' then
    raise exception 'VARIANT_REQUIRED';
  end if;
  if jsonb_array_length(p_variants) = 0 then
    raise exception 'VARIANT_REQUIRED';
  end if;

  if v_id is null then
    insert into public.products (
      collection_id, slug, name, summary, description, specs, has_plug,
      is_active, is_featured
    )
    select r.collection_id, r.slug, r.name, r.summary, r.description, r.specs, r.has_plug,
           r.is_active, r.is_featured
    from jsonb_populate_record(null::public.products, p_product) r
    returning id into v_id;
  else
    update public.products p
    set collection_id = r.collection_id, slug = r.slug, name = r.name,
        summary = r.summary, description = r.description,
        specs = r.specs, has_plug = r.has_plug, is_active = r.is_active, is_featured = r.is_featured
    from jsonb_populate_record(null::public.products, p_product) r
    where p.id = v_id;
    if not found then
      raise exception 'PRODUCT_NOT_FOUND';
    end if;
  end if;

  delete from public.product_variants v
  where v.product_id = v_id
    and v.id not in (
      select i.id from jsonb_to_recordset(p_variants) as i (id uuid) where i.id is not null
    );

  for v_variant in
    select * from jsonb_to_recordset(p_variants) as i (
      id uuid, sku text, name text, color_family public.color_family, swatch text, photos text[],
      prices jsonb, stock int, stock_seen int, is_active boolean, position int
    )
  loop
    if v_variant.id is null then
      insert into public.product_variants (
        product_id, sku, name, color_family, swatch, photos, prices, stock, is_active, position
      ) values (
        v_id, v_variant.sku, v_variant.name, v_variant.color_family, v_variant.swatch, v_variant.photos,
        v_variant.prices, v_variant.stock, v_variant.is_active, v_variant.position
      );
    else
      update public.product_variants v
      set sku = v_variant.sku, name = v_variant.name, color_family = v_variant.color_family,
          swatch = v_variant.swatch, photos = v_variant.photos, prices = v_variant.prices,
          stock = greatest(0, v.stock + v_variant.stock - v_variant.stock_seen),
          is_active = v_variant.is_active, position = v_variant.position
      where v.id = v_variant.id and v.product_id = v_id;
    end if;
  end loop;

  return v_id;
end;
$$;

-- ---------------------------------------------------------------------------
-- Access: explicit grants first, then row level security
-- ---------------------------------------------------------------------------

revoke all on all tables in schema public from anon, authenticated;
revoke all on all functions in schema public from public, anon, authenticated;
revoke all on all functions in schema private from public;

grant usage on schema public, private to anon, authenticated;
grant execute on function private.is_admin() to anon, authenticated;

grant select on public.collections, public.products, public.product_variants,
  public.shipping_zones, public.countries to anon, authenticated;
grant insert, update, delete on public.products, public.product_variants to authenticated;

-- Column grant: a customer can rename themselves but cannot touch `role`.
grant select on public.profiles to authenticated;
grant update (full_name, phone) on public.profiles to authenticated;

-- Orders are read-only through the API. Writes go through the functions above.
grant select on public.orders, public.order_items, public.order_events to authenticated;

grant execute on function public.place_order(
  uuid, jsonb, text, text, text, text, text, text, text, text, text, int
) to anon, authenticated;
grant execute on function public.get_order_by_token(uuid) to anon, authenticated;
grant execute on function public.set_order_status(uuid, public.order_status) to authenticated;
grant execute on function public.save_product(jsonb, jsonb) to authenticated;

alter table public.profiles enable row level security;
alter table public.collections enable row level security;
alter table public.products enable row level security;
alter table public.product_variants enable row level security;
alter table public.shipping_zones enable row level security;
alter table public.countries enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.order_events enable row level security;

create policy "own profile or admin" on public.profiles for select to authenticated
  using (id = (select auth.uid()) or (select private.is_admin()));
create policy "update own profile" on public.profiles for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));

create policy "collections are public" on public.collections for select using (true);
create policy "zones are public" on public.shipping_zones for select using (true);
create policy "countries are public" on public.countries for select using (true);

create policy "active products are public" on public.products for select
  using (is_active or (select private.is_admin()));
create policy "admins insert products" on public.products for insert to authenticated
  with check ((select private.is_admin()));
create policy "admins update products" on public.products for update to authenticated
  using ((select private.is_admin())) with check ((select private.is_admin()));
create policy "admins delete products" on public.products for delete to authenticated
  using ((select private.is_admin()));

create policy "active variants are public" on public.product_variants for select
  using (
    (is_active and exists (
      select 1 from public.products p where p.id = product_id and p.is_active
    ))
    or (select private.is_admin())
  );
create policy "admins insert variants" on public.product_variants for insert to authenticated
  with check ((select private.is_admin()));
create policy "admins update variants" on public.product_variants for update to authenticated
  using ((select private.is_admin())) with check ((select private.is_admin()));
create policy "admins delete variants" on public.product_variants for delete to authenticated
  using ((select private.is_admin()));

create policy "own orders or admin" on public.orders for select to authenticated
  using (user_id = (select auth.uid()) or (select private.is_admin()));
create policy "items of visible orders" on public.order_items for select to authenticated
  using (exists (select 1 from public.orders o where o.id = order_id));
create policy "events of visible orders" on public.order_events for select to authenticated
  using (exists (select 1 from public.orders o where o.id = order_id));
