-- Brand ↔ department links (a brand shows in a department even before it has products)
create table if not exists sn_brand_departments (
  brand_id uuid not null references sn_brands(id) on delete cascade,
  department_id uuid not null references sn_departments(id) on delete cascade,
  primary key (brand_id, department_id)
);
alter table sn_brand_departments enable row level security;
drop policy if exists sn_brand_departments_read on sn_brand_departments;
create policy sn_brand_departments_read on sn_brand_departments for select using (true);
drop policy if exists sn_brand_departments_admin on sn_brand_departments;
create policy sn_brand_departments_admin on sn_brand_departments for all using (sn_is_admin()) with check (sn_is_admin());

-- Men's barbering department, placed after hair
update sn_departments set sort = sort + 1 where sort >= 3 and slug <> 'barber';
insert into sn_departments (slug, name_ar, name_en, name_ru, name_he, tagline, tagline_en, tagline_ru, tagline_he, accent, sort, active)
values ('barber', 'القسم الرجالي', 'Men''s Section', 'Мужской отдел', 'מחלקת גברים',
        'ماكينات ومنتجات وأدوات القص الرجالي', 'Clippers, products and tools for men''s cuts',
        'Машинки, средства и инструменты для мужских стрижек', 'מכונות, מוצרים וכלים לתספורת גברים', '#A89A86', 3, true)
on conflict (slug) do nothing;

insert into sn_sections (department_id, slug, name_ar, name_en, name_ru, name_he, sort)
select d.id, v.slug, v.ar, v.en, v.ru, v.he, v.sort from sn_departments d,
  (values ('barber-clippers', 'ماكينات الحلاقة', 'Clippers & trimmers', 'Машинки и триммеры', 'מכונות תספורת', 1),
          ('barber-products', 'منتجات الحلاقة والتصفيف', 'Barber & styling products', 'Средства для бритья и укладки', 'מוצרי גילוח ועיצוב', 2),
          ('barber-tools', 'أمواس ومقصات وأدوات', 'Razors, scissors & tools', 'Бритвы, ножницы и инструменты', 'סכינים, מספריים וכלים', 3)) as v(slug, ar, en, ru, he, sort)
where d.slug = 'barber' on conflict do nothing;

-- Brands from the company's lists
insert into sn_brands (slug, name, name_ar, sort, active) values
  ('anna-lotan', 'ANNA LOTAN', 'آنا لوتان', 10, true),
  ('vega-clinic', 'VEGA CLINIC', 'فيغا كلينك', 11, true),
  ('dr-kadir', 'DR. KADIR', 'د. كادير', 12, true),
  ('chic', 'CHIC', 'شيك', 20, true),
  ('da-vinci', 'DA VINCI', 'دافنشي', 21, true),
  ('jasmin-beauty', 'JASMIN BEAUTY', 'ياسمين بيوتي', 22, true),
  ('kadus', 'KADUS', 'كادوس', 30, true),
  ('zotos', 'ZOTOS', 'زوتوس', 31, true),
  ('fanola', 'FANOLA', 'فانولا', 32, true),
  ('montibello', 'MONTIBELLO', 'مونتيبيلو', 33, true),
  ('trinity', 'TRINITY', 'ترينيتي', 34, true),
  ('joico', 'JOICO', 'جويكو', 35, true),
  ('oto', 'O.T.O', 'أو.تي.أو', 36, true),
  ('24k-gold', '24K GOLD', '24 قيراط غولد', 37, true),
  ('nature-shine', 'NATURE SHINE', 'نيتشر شاين', 38, true),
  ('bain-de-terre', 'BAIN DE TERRE', 'بان دو تير', 39, true),
  ('direction', 'DIRECTION', 'دايركشن', 40, true),
  ('dimension', 'DIMENSION', 'دايمنشن', 41, true),
  ('nature-touch', 'NATURE TOUCH', 'نيتشر تاتش', 42, true),
  ('sensience', 'SENSIENCE', 'سينسينس', 43, true),
  ('wunderbar', 'WUNDERBAR', 'وندربار', 44, true),
  ('morfose', 'MORFOSE', 'مورفوز', 45, true),
  ('carina', 'CARINA', 'كارينا', 46, true),
  ('success', 'SUCCESS', 'سكسس', 47, true),
  ('red-one', 'RED ONE', 'ريد ون', 50, true),
  ('vgr', 'VGR', 'في جي آر', 51, true),
  ('wahl', 'WAHL', 'وول', 52, true),
  ('various-barber', 'VARIOUS BRANDS', 'ماركات متنوعة', 59, true)
on conflict (slug) do nothing;

insert into sn_brand_departments (brand_id, department_id)
select b.id, d.id from (values
  ('christina','skin'), ('kart','skin'), ('anna-lotan','skin'), ('vega-clinic','skin'), ('dr-kadir','skin'),
  ('kart','nails'), ('chic','nails'), ('da-vinci','nails'), ('jasmin-beauty','nails'),
  ('kadus','hair'), ('zotos','hair'), ('fanola','hair'), ('montibello','hair'), ('trinity','hair'), ('joico','hair'),
  ('oto','hair'), ('24k-gold','hair'), ('nature-shine','hair'), ('bain-de-terre','hair'), ('direction','hair'),
  ('dimension','hair'), ('nature-touch','hair'), ('sensience','hair'), ('wunderbar','hair'), ('morfose','hair'), ('carina','hair'), ('success','hair'),
  ('red-one','barber'), ('fanola','barber'), ('vgr','barber'), ('wahl','barber'), ('various-barber','barber')
) as v(b, d) join sn_brands b on b.slug = v.b join sn_departments d on d.slug = v.d
on conflict do nothing;
