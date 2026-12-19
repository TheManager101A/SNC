-- Star Nation Cosmetics (SNC) — lives in the Pingo Supabase project, every object prefixed sn_

create extension if not exists pgcrypto;

-- ───────── admins ─────────
create table if not exists public.sn_admins (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  full_name text,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create or replace function public.sn_is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.sn_admins a
    where a.active and lower(a.email) = lower(coalesce(auth.jwt() ->> 'email', ''))
  );
$$;

-- ───────── catalog ─────────
create table if not exists public.sn_departments (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name_ar text not null,
  name_en text not null,
  tagline text,
  accent text not null default '#C9A96E',
  sort int not null default 0,
  active boolean not null default true
);

create table if not exists public.sn_sections (
  id uuid primary key default gen_random_uuid(),
  department_id uuid not null references public.sn_departments(id) on delete cascade,
  slug text not null,
  name_ar text not null,
  name_en text,
  sort int not null default 0,
  unique (department_id, slug)
);

create table if not exists public.sn_brands (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  name_ar text,
  description text,
  logo_url text,
  cover_url text,
  website text,
  sort int not null default 0,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.sn_products (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name_ar text not null,
  name_en text,
  brand_id uuid references public.sn_brands(id) on delete set null,
  department_id uuid references public.sn_departments(id) on delete set null,
  section_id uuid references public.sn_sections(id) on delete set null,
  description text,
  size_label text,
  price numeric(10,2) not null default 0 check (price >= 0),
  compare_price numeric(10,2) check (compare_price is null or compare_price >= 0),
  stock int not null default 0,
  sku text,
  barcode text,
  image_url text,
  images text[] not null default '{}',
  tag text,
  featured boolean not null default false,
  active boolean not null default true,
  is_demo boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists sn_products_dept_idx on public.sn_products(department_id);
create index if not exists sn_products_brand_idx on public.sn_products(brand_id);

create table if not exists public.sn_banners (
  id uuid primary key default gen_random_uuid(),
  kicker text,
  title text not null,
  subtitle text,
  image_url text,
  link text,
  sort int not null default 0,
  active boolean not null default true
);

create table if not exists public.sn_settings (
  key text primary key,
  value text
);

-- ───────── customers / traders ─────────
create table if not exists public.sn_profiles (
  auth_user_id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  phone text,
  city text,
  address text,
  is_trader boolean not null default false,
  shop_name text,
  created_at timestamptz not null default now()
);

-- ───────── orders ─────────
create sequence if not exists public.sn_order_no start 1001;
create table if not exists public.sn_orders (
  id uuid primary key default gen_random_uuid(),
  number int not null default nextval('public.sn_order_no') unique,
  auth_user_id uuid references auth.users(id) on delete set null,
  customer_name text not null,
  phone text not null,
  city text not null,
  address text,
  notes text,
  subtotal numeric(10,2) not null default 0,
  delivery_fee numeric(10,2) not null default 0,
  total numeric(10,2) not null default 0,
  status text not null default 'new' check (status in ('new','confirmed','preparing','shipped','delivered','cancelled')),
  source text not null default 'store' check (source in ('store','quote')),
  quote_id uuid,
  created_at timestamptz not null default now()
);

create table if not exists public.sn_order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.sn_orders(id) on delete cascade,
  product_id uuid references public.sn_products(id) on delete set null,
  name text not null,
  unit_price numeric(10,2) not null,
  qty int not null check (qty > 0),
  line_total numeric(10,2) not null
);

-- ───────── wholesale quotes ─────────
create sequence if not exists public.sn_quote_no start 1001;
create table if not exists public.sn_quotes (
  id uuid primary key default gen_random_uuid(),
  number int not null default nextval('public.sn_quote_no') unique,
  auth_user_id uuid not null references auth.users(id) on delete cascade,
  shop_name text not null,
  contact_name text not null,
  phone text not null,
  city text not null,
  address text,
  notes text,
  status text not null default 'submitted' check (status in ('submitted','priced','accepted','rejected','cancelled')),
  admin_note text,
  valid_until timestamptz,
  total numeric(10,2),
  order_id uuid references public.sn_orders(id) on delete set null,
  created_at timestamptz not null default now(),
  priced_at timestamptz
);

create table if not exists public.sn_quote_items (
  id uuid primary key default gen_random_uuid(),
  quote_id uuid not null references public.sn_quotes(id) on delete cascade,
  product_id uuid references public.sn_products(id) on delete set null,
  name text not null,
  qty int not null check (qty > 0),
  retail_price numeric(10,2) not null,
  wholesale_price numeric(10,2) check (wholesale_price is null or wholesale_price >= 0)
);

-- ───────── RLS ─────────
alter table public.sn_admins enable row level security;
alter table public.sn_departments enable row level security;
alter table public.sn_sections enable row level security;
alter table public.sn_brands enable row level security;
alter table public.sn_products enable row level security;
alter table public.sn_banners enable row level security;
alter table public.sn_settings enable row level security;
alter table public.sn_profiles enable row level security;
alter table public.sn_orders enable row level security;
alter table public.sn_order_items enable row level security;
alter table public.sn_quotes enable row level security;
alter table public.sn_quote_items enable row level security;

create policy sn_admins_admin on public.sn_admins for all using (public.sn_is_admin()) with check (public.sn_is_admin());

create policy sn_dept_read on public.sn_departments for select using (active or public.sn_is_admin());
create policy sn_dept_admin on public.sn_departments for all using (public.sn_is_admin()) with check (public.sn_is_admin());
create policy sn_sec_read on public.sn_sections for select using (true);
create policy sn_sec_admin on public.sn_sections for all using (public.sn_is_admin()) with check (public.sn_is_admin());
create policy sn_brand_read on public.sn_brands for select using (active or public.sn_is_admin());
create policy sn_brand_admin on public.sn_brands for all using (public.sn_is_admin()) with check (public.sn_is_admin());
create policy sn_prod_read on public.sn_products for select using (active or public.sn_is_admin());
create policy sn_prod_admin on public.sn_products for all using (public.sn_is_admin()) with check (public.sn_is_admin());
create policy sn_banner_read on public.sn_banners for select using (active or public.sn_is_admin());
create policy sn_banner_admin on public.sn_banners for all using (public.sn_is_admin()) with check (public.sn_is_admin());
create policy sn_settings_read on public.sn_settings for select using (true);
create policy sn_settings_admin on public.sn_settings for all using (public.sn_is_admin()) with check (public.sn_is_admin());

create policy sn_profile_own on public.sn_profiles for all using (auth_user_id = auth.uid() or public.sn_is_admin())
  with check (auth_user_id = auth.uid() or public.sn_is_admin());

create policy sn_orders_read on public.sn_orders for select using ((auth.uid() is not null and auth_user_id = auth.uid()) or public.sn_is_admin());
create policy sn_orders_admin on public.sn_orders for update using (public.sn_is_admin()) with check (public.sn_is_admin());
create policy sn_orders_admin_del on public.sn_orders for delete using (public.sn_is_admin());
create policy sn_oi_read on public.sn_order_items for select using (
  public.sn_is_admin() or exists (select 1 from public.sn_orders o where o.id = order_id and o.auth_user_id = auth.uid()));

create policy sn_quotes_read on public.sn_quotes for select using (auth_user_id = auth.uid() or public.sn_is_admin());
create policy sn_quotes_admin on public.sn_quotes for update using (public.sn_is_admin()) with check (public.sn_is_admin());
create policy sn_quotes_admin_del on public.sn_quotes for delete using (public.sn_is_admin());
create policy sn_qi_read on public.sn_quote_items for select using (
  public.sn_is_admin() or exists (select 1 from public.sn_quotes q where q.id = quote_id and q.auth_user_id = auth.uid()));
create policy sn_qi_admin on public.sn_quote_items for update using (public.sn_is_admin()) with check (public.sn_is_admin());

-- ───────── RPCs (prices always come from the database) ─────────
create or replace function public.sn_place_order(p jsonb) returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  o public.sn_orders;
  it jsonb;
  pr public.sn_products;
  q int;
  sub numeric := 0;
  fee numeric := 0;
  city text := trim(coalesce(p->>'city',''));
begin
  if coalesce(trim(p->>'name'),'') = '' or coalesce(trim(p->>'phone'),'') = '' or city = '' then
    raise exception 'missing_fields';
  end if;
  if jsonb_typeof(p->'items') <> 'array' or jsonb_array_length(p->'items') = 0 then
    raise exception 'empty_cart';
  end if;
  select coalesce(nullif(value,'')::numeric, 0) into fee from sn_settings
    where key = case when city in ('القدس','Jerusalem') then 'delivery_jerusalem'
                     when city in ('الداخل','48') then 'delivery_48' else 'delivery_westbank' end;
  fee := coalesce(fee, 0);
  insert into sn_orders(auth_user_id, customer_name, phone, city, address, notes)
    values (auth.uid(), left(trim(p->>'name'),120), left(trim(p->>'phone'),40), left(city,60), left(p->>'address',300), left(p->>'notes',600))
    returning * into o;
  for it in select * from jsonb_array_elements(p->'items') loop
    q := greatest(1, least(500, coalesce((it->>'qty')::int, 1)));
    select * into pr from sn_products where id = (it->>'product_id')::uuid and active;
    if not found then raise exception 'product_unavailable'; end if;
    insert into sn_order_items(order_id, product_id, name, unit_price, qty, line_total)
      values (o.id, pr.id, pr.name_ar, pr.price, q, pr.price * q);
    sub := sub + pr.price * q;
  end loop;
  update sn_orders set subtotal = sub, delivery_fee = fee, total = sub + fee where id = o.id;
  return jsonb_build_object('number', o.number, 'total', sub + fee);
end $$;

create or replace function public.sn_submit_quote(p jsonb) returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  qt public.sn_quotes;
  it jsonb;
  pr public.sn_products;
  q int;
begin
  if auth.uid() is null then raise exception 'login_required'; end if;
  if coalesce(trim(p->>'shop_name'),'') = '' or coalesce(trim(p->>'contact_name'),'') = '' or coalesce(trim(p->>'phone'),'') = '' or coalesce(trim(p->>'city'),'') = '' then
    raise exception 'missing_fields';
  end if;
  if jsonb_typeof(p->'items') <> 'array' or jsonb_array_length(p->'items') = 0 then raise exception 'empty_cart'; end if;
  insert into sn_quotes(auth_user_id, shop_name, contact_name, phone, city, address, notes)
    values (auth.uid(), left(trim(p->>'shop_name'),120), left(trim(p->>'contact_name'),120), left(trim(p->>'phone'),40), left(trim(p->>'city'),60), left(p->>'address',300), left(p->>'notes',600))
    returning * into qt;
  for it in select * from jsonb_array_elements(p->'items') loop
    q := greatest(1, least(10000, coalesce((it->>'qty')::int, 1)));
    select * into pr from sn_products where id = (it->>'product_id')::uuid and active;
    if not found then continue; end if;
    insert into sn_quote_items(quote_id, product_id, name, qty, retail_price) values (qt.id, pr.id, pr.name_ar, q, pr.price);
  end loop;
  insert into sn_profiles(auth_user_id, full_name, phone, city, address, is_trader, shop_name)
    values (auth.uid(), p->>'contact_name', p->>'phone', p->>'city', p->>'address', true, p->>'shop_name')
    on conflict (auth_user_id) do update set is_trader = true, shop_name = excluded.shop_name,
      full_name = coalesce(sn_profiles.full_name, excluded.full_name), phone = coalesce(sn_profiles.phone, excluded.phone);
  return jsonb_build_object('number', qt.number, 'id', qt.id);
end $$;

-- admin sends prices back to the trader
create or replace function public.sn_price_quote(p_quote uuid, p_prices jsonb, p_note text, p_days int) returns void
language plpgsql security definer set search_path = public as $$
declare it jsonb; t numeric;
begin
  if not public.sn_is_admin() then raise exception 'forbidden'; end if;
  for it in select * from jsonb_array_elements(p_prices) loop
    update sn_quote_items set wholesale_price = (it->>'price')::numeric
      where id = (it->>'id')::uuid and quote_id = p_quote;
  end loop;
  if exists (select 1 from sn_quote_items where quote_id = p_quote and wholesale_price is null) then
    raise exception 'missing_prices';
  end if;
  select sum(wholesale_price * qty) into t from sn_quote_items where quote_id = p_quote;
  update sn_quotes set status = 'priced', total = t, admin_note = nullif(trim(coalesce(p_note,'')),''),
    priced_at = now(), valid_until = now() + make_interval(days => greatest(1, coalesce(p_days, 7)))
    where id = p_quote and status in ('submitted','priced');
end $$;

-- trader accepts the priced quote: it becomes an order at wholesale prices
create or replace function public.sn_accept_quote(p_quote uuid) returns jsonb
language plpgsql security definer set search_path = public as $$
declare qt public.sn_quotes; o public.sn_orders;
begin
  select * into qt from sn_quotes where id = p_quote and auth_user_id = auth.uid() for update;
  if not found then raise exception 'not_found'; end if;
  if qt.status <> 'priced' then raise exception 'not_priced'; end if;
  if qt.valid_until is not null and qt.valid_until < now() then raise exception 'expired'; end if;
  insert into sn_orders(auth_user_id, customer_name, phone, city, address, notes, subtotal, delivery_fee, total, source, quote_id)
    values (qt.auth_user_id, qt.shop_name || ' — ' || qt.contact_name, qt.phone, qt.city, qt.address, qt.notes, qt.total, 0, qt.total, 'quote', qt.id)
    returning * into o;
  insert into sn_order_items(order_id, product_id, name, unit_price, qty, line_total)
    select o.id, product_id, name, wholesale_price, qty, wholesale_price * qty from sn_quote_items where quote_id = qt.id;
  update sn_quotes set status = 'accepted', order_id = o.id where id = qt.id;
  return jsonb_build_object('order_number', o.number);
end $$;

create or replace function public.sn_cancel_quote(p_quote uuid) returns void
language sql security definer set search_path = public as $$
  update public.sn_quotes set status = 'cancelled'
  where id = p_quote and auth_user_id = auth.uid() and status in ('submitted','priced');
$$;

revoke all on function public.sn_place_order(jsonb) from public;
grant execute on function public.sn_place_order(jsonb) to anon, authenticated;
revoke all on function public.sn_submit_quote(jsonb) from public, anon;
grant execute on function public.sn_submit_quote(jsonb) to authenticated;
revoke all on function public.sn_price_quote(uuid, jsonb, text, int) from public, anon;
grant execute on function public.sn_price_quote(uuid, jsonb, text, int) to authenticated;
revoke all on function public.sn_accept_quote(uuid) from public, anon;
grant execute on function public.sn_accept_quote(uuid) to authenticated;
revoke all on function public.sn_cancel_quote(uuid) from public, anon;
grant execute on function public.sn_cancel_quote(uuid) to authenticated;

-- ───────── storage ─────────
insert into storage.buckets (id, name, public) values ('sn-media', 'sn-media', true) on conflict (id) do nothing;
create policy sn_media_admin_insert on storage.objects for insert to authenticated with check (bucket_id = 'sn-media' and public.sn_is_admin());
create policy sn_media_admin_update on storage.objects for update to authenticated using (bucket_id = 'sn-media' and public.sn_is_admin());
create policy sn_media_admin_delete on storage.objects for delete to authenticated using (bucket_id = 'sn-media' and public.sn_is_admin());
