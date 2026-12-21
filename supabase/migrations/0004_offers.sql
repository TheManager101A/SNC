-- Store offers: percentage discount on chosen products, a brand, or a department
create table if not exists sn_offers (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  title_en text,
  percent numeric not null check (percent > 0 and percent <= 90),
  scope text not null check (scope in ('products','brand','department')),
  brand_id uuid references sn_brands(id) on delete cascade,
  department_id uuid references sn_departments(id) on delete cascade,
  starts_at timestamptz,
  ends_at timestamptz,
  active boolean not null default true,
  created_at timestamptz not null default now()
);
create table if not exists sn_offer_products (
  offer_id uuid not null references sn_offers(id) on delete cascade,
  product_id uuid not null references sn_products(id) on delete cascade,
  primary key (offer_id, product_id)
);
create index if not exists sn_offer_products_product on sn_offer_products(product_id);

alter table sn_offers enable row level security;
alter table sn_offer_products enable row level security;
drop policy if exists sn_offers_read on sn_offers;
create policy sn_offers_read on sn_offers for select using (true);
drop policy if exists sn_offers_admin on sn_offers;
create policy sn_offers_admin on sn_offers for all using (sn_is_admin()) with check (sn_is_admin());
drop policy if exists sn_offer_products_read on sn_offer_products;
create policy sn_offer_products_read on sn_offer_products for select using (true);
drop policy if exists sn_offer_products_admin on sn_offer_products;
create policy sn_offer_products_admin on sn_offer_products for all using (sn_is_admin()) with check (sn_is_admin());

-- Best active discount for a product (PostgREST computed field)
create or replace function sn_discount_pct(p sn_products) returns numeric
language sql stable security definer set search_path = public as $$
  select coalesce(max(o.percent), 0) from sn_offers o
  where o.active
    and (o.starts_at is null or o.starts_at <= now())
    and (o.ends_at is null or o.ends_at > now())
    and ( (o.scope = 'brand' and o.brand_id = p.brand_id)
       or (o.scope = 'department' and o.department_id = p.department_id)
       or (o.scope = 'products' and exists (select 1 from sn_offer_products op where op.offer_id = o.id and op.product_id = p.id)) )
$$;

create or replace function sn_sale_price(p sn_products) returns numeric
language sql stable security definer set search_path = public as $$
  select case when sn_discount_pct(p) > 0 then round(p.price * (1 - sn_discount_pct(p) / 100)) else p.price end
$$;
grant execute on function sn_discount_pct(sn_products), sn_sale_price(sn_products) to anon, authenticated;

-- Orders charge the discounted price
create or replace function public.sn_place_order(p jsonb)
 returns jsonb language plpgsql security definer set search_path to 'public' as $function$
declare
  o public.sn_orders; it jsonb; pr public.sn_products; q int; up numeric;
  sub numeric := 0; fee numeric := 0; city text := trim(coalesce(p->>'city',''));
begin
  if coalesce(trim(p->>'name'),'') = '' or coalesce(trim(p->>'phone'),'') = '' or city = '' then raise exception 'missing_fields'; end if;
  if jsonb_typeof(p->'items') <> 'array' or jsonb_array_length(p->'items') = 0 then raise exception 'empty_cart'; end if;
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
    up := sn_sale_price(pr);
    insert into sn_order_items(order_id, product_id, name, unit_price, qty, line_total)
      values (o.id, pr.id, pr.name_ar, up, q, up * q);
    sub := sub + up * q;
  end loop;
  update sn_orders set subtotal = sub, delivery_fee = fee, total = sub + fee where id = o.id;
  return jsonb_build_object('number', o.number, 'total', sub + fee);
end $function$;
