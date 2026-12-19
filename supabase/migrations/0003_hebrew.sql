-- Hebrew columns (applied as migration "sn_hebrew")
alter table sn_departments add column if not exists name_he text, add column if not exists tagline_he text;
alter table sn_sections    add column if not exists name_he text;
alter table sn_brands      add column if not exists description_he text;
alter table sn_products    add column if not exists name_he text, add column if not exists description_he text;
