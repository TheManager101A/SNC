-- Russian/English columns, supplier source fields, new sections, KART brand.
-- Applied to the Pingo Supabase project as "sn_i18n_and_sources"; products were imported from
-- christina-cosmeceuticals.com (Shopify products.json) and kart.net.in (WooCommerce Store API)
-- into sn_import_raw, then mapped into sn_products (price = ceil(supplier USD price × usd_rate)).
alter table sn_products add column if not exists name_ru text, add column if not exists description_en text, add column if not exists description_ru text,
  add column if not exists source text, add column if not exists source_id text, add column if not exists source_url text,
  add column if not exists source_price numeric(10,2), add column if not exists source_currency text;
create unique index if not exists sn_products_source_uidx on sn_products(source, source_id);
alter table sn_departments add column if not exists name_ru text, add column if not exists tagline_en text, add column if not exists tagline_ru text;
alter table sn_sections add column if not exists name_ru text;
alter table sn_brands add column if not exists description_en text, add column if not exists description_ru text;
alter table sn_banners add column if not exists title_en text, add column if not exists title_ru text, add column if not exists subtitle_en text, add column if not exists subtitle_ru text;
