-- Department photos (replace the drawn art)
alter table sn_departments add column if not exists image_url text;

-- Banners: full translations, accent line and button label
alter table sn_banners
  add column if not exists title_he text, add column if not exists subtitle_he text,
  add column if not exists accent text, add column if not exists accent_en text, add column if not exists accent_ru text, add column if not exists accent_he text,
  add column if not exists cta text, add column if not exists cta_en text, add column if not exists cta_ru text, add column if not exists cta_he text;

-- Turn the built-in hero slides into editable banners (only if none exist yet)
insert into sn_banners (kicker, title, title_en, title_ru, title_he, accent, accent_en, accent_ru, accent_he, subtitle, subtitle_en, subtitle_ru, subtitle_he, cta, cta_en, cta_ru, cta_he, link, sort, active)
select * from (values
  ('STAR NATION · COSMETICS', 'جمالٌ احترافي', 'Professional beauty', 'Профессиональная красота', 'יופי מקצועי',
   'بمعايير الصالونات', 'to salon standards', 'по стандартам салонов', 'בסטנדרט של סלונים',
   'عناية بالبشرة والشعر والأظافر، أجهزة تجميل ومستلزمات صالونات من أهم الماركات العالمية — للأفراد بأسعار المتجر، وللتجّار بعروض أسعار جملة خاصة.',
   'Skin, hair and nail care, beauty devices and salon supplies from leading global brands — store prices for everyone, special wholesale quotes for traders.',
   'Уход за кожей, волосами и ногтями, аппараты красоты и товары для салонов от ведущих мировых брендов — розничные цены для всех и оптовые предложения для профессионалов.',
   'טיפוח עור, שיער וציפורניים, מכשירי יופי וציוד לסלונים מהמותגים המובילים בעולם — מחירי חנות לכולם, והצעות סיטונאיות מיוחדות לבעלי עסקים.',
   'تسوّق الآن', 'Shop now', 'В магазин', 'לחנות', '/shop', 1, true),
  ('FOR PROFESSIONALS', 'سلّتك بسعر الجملة', 'Your cart at wholesale', 'Ваша корзина по опту', 'הסל שלך במחיר סיטונאי',
   'خلال ساعات', 'within hours', 'за считанные часы', 'תוך שעות',
   'عبّئ السلة كأي متجر، أرسلها كطلب عرض سعر، والإدارة ترجع لك أسعار الجملة لتعتمدها بضغطة.',
   'Fill your cart like any store, send it as a quote request, and we send back wholesale prices you approve in one tap.',
   'Соберите корзину, отправьте её как запрос — мы пришлём оптовые цены, которые вы подтвердите одним нажатием.',
   'ממלאים סל כמו בכל חנות, שולחים כבקשת הצעת מחיר, ואנחנו מחזירים מחירים סיטונאיים לאישור בלחיצה.',
   'اطلب عرض سعر', 'Request a quote', 'Запросить цену', 'בקשת הצעת מחיר', '/cart?mode=wholesale', 2, true),
  ('TRAINING & SERVICES', 'أكثر من متجر', 'More than a store', 'Больше, чем магазин', 'יותר מחנות',
   'تدريب وصيانة وتجهيز', 'training, service, setup', 'обучение, сервис, оснащение', 'הדרכה, תחזוקה והקמה',
   'دورات عملية على الأجهزة والمنتجات، صيانة وتجديد معدات، وتجهيز صالونات من الخطوة الأولى.',
   'Hands-on courses on devices and products, equipment maintenance and renewal, and full salon setup from step one.',
   'Практические курсы по аппаратам и продукции, обслуживание оборудования и оснащение салонов с нуля.',
   'קורסים מעשיים על מכשירים ומוצרים, תחזוקה וחידוש ציוד, והקמת סלונים מהצעד הראשון.',
   'اكتشف الخدمات', 'Explore services', 'Наши услуги', 'לשירותים', '/services', 3, true)
) as v
where not exists (select 1 from sn_banners);

-- Courses & services managed from the admin
create table if not exists sn_programs (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('course','service')),
  title text not null, title_en text, title_ru text, title_he text,
  description text, description_en text, description_ru text, description_he text,
  image_url text,
  date_label text,
  price numeric,
  announce boolean not null default false,
  sort int not null default 0,
  active boolean not null default true,
  created_at timestamptz not null default now()
);
alter table sn_programs enable row level security;
drop policy if exists sn_programs_read on sn_programs;
create policy sn_programs_read on sn_programs for select using (active or sn_is_admin());
drop policy if exists sn_programs_admin on sn_programs;
create policy sn_programs_admin on sn_programs for all using (sn_is_admin()) with check (sn_is_admin());

insert into sn_programs (kind, title, title_en, title_ru, title_he, description, description_en, description_ru, description_he, sort)
select * from (values
  ('course','العناية بالبشرة','Skin care','Уход за кожей','טיפוח עור','بروتوكولات العلاج واستخدام المنتجات الاحترافية.','Treatment protocols and professional product use.','Протоколы процедур и профессиональная продукция.','פרוטוקולי טיפול ושימוש במוצרים מקצועיים.',1),
  ('course','الأظافر والقدم','Nails & feet','Ногти и стопы','ציפורניים וכפות רגליים','الجل، الباديكير، والتعامل مع الأجهزة والمواد الأولية.','Gel, pedicure, devices and raw materials.','Гель, педикюр, аппараты и материалы.','ג׳ל, פדיקור, מכשירים וחומרי גלם.',2),
  ('course','الرموش','Lashes','Ресницы','ריסים','تقنيات التركيب والعناية والمستلزمات.','Application techniques, care and supplies.','Техники наращивания, уход и материалы.','טכניקות הדבקה, טיפוח וחומרים.',3),
  ('course','الأجهزة والليزر','Devices & laser','Аппараты и лазер','מכשירים ולייזר','تشغيل آمن للأجهزة وإعداداتها.','Safe operation and device settings.','Безопасная работа и настройки аппаратов.','הפעלה בטוחה והגדרות מכשירים.',4),
  ('service','دورات تعليمية','Training courses','Обучение','קורסים','تدريب على استخدام المنتجات والأجهزة.','Training on products and devices.','Обучение работе с продукцией и аппаратами.','הדרכה על מוצרים ומכשירים.',1),
  ('service','صيانة','Maintenance','Сервис','תחזוקה','فحص وصيانة أجهزة التجميل والليزر.','Inspection and repair of beauty and laser devices.','Диагностика и ремонт аппаратов и лазеров.','בדיקה ותיקון של מכשירי יופי ולייזר.',2),
  ('service','تجديد معدات','Equipment renewal','Обновление оборудования','חידוש ציוד','إعادة الأجهزة والمعدات لأفضل حال.','Bringing devices and equipment back to top shape.','Восстановление оборудования.','החזרת מכשירים וציוד למצב מעולה.',3),
  ('service','تجهيز صالونات','Salon setup','Оснащение салонов','הקמת סלונים','من الخطوة الأولى حتى الافتتاح: التخطيط، الأجهزة، والمنتجات.','From step one to opening day: planning, devices and products.','От идеи до открытия: планирование, аппараты, продукция.','מהצעד הראשון ועד הפתיחה: תכנון, מכשירים ומוצרים.',4)
) as v where not exists (select 1 from sn_programs);

insert into sn_settings (key, value) values ('snapchat', '') on conflict (key) do nothing;

-- Quotes can be re-priced in any status: accepted quotes update their order, closed ones are re-sent to the trader
create or replace function public.sn_price_quote(p_quote uuid, p_prices jsonb, p_note text, p_days integer)
 returns void language plpgsql security definer set search_path to 'public' as $function$
declare it jsonb; t numeric; qt public.sn_quotes; sub numeric;
begin
  if not public.sn_is_admin() then raise exception 'forbidden'; end if;
  select * into qt from sn_quotes where id = p_quote for update;
  if not found then raise exception 'not_found'; end if;
  for it in select * from jsonb_array_elements(p_prices) loop
    update sn_quote_items set wholesale_price = (it->>'price')::numeric
      where id = (it->>'id')::uuid and quote_id = p_quote;
  end loop;
  if exists (select 1 from sn_quote_items where quote_id = p_quote and wholesale_price is null) then
    raise exception 'missing_prices';
  end if;
  select sum(wholesale_price * qty) into t from sn_quote_items where quote_id = p_quote;
  if qt.status = 'accepted' and qt.order_id is not null then
    update sn_order_items oi set unit_price = qi.wholesale_price, line_total = qi.wholesale_price * oi.qty
      from sn_quote_items qi
      where oi.order_id = qt.order_id and qi.quote_id = p_quote and qi.product_id = oi.product_id;
    select coalesce(sum(line_total), 0) into sub from sn_order_items where order_id = qt.order_id;
    update sn_orders set subtotal = sub, total = sub + coalesce(delivery_fee, 0) where id = qt.order_id;
    update sn_quotes set total = t, admin_note = nullif(trim(coalesce(p_note,'')),'') where id = p_quote;
  else
    update sn_quotes set status = 'priced', total = t, admin_note = nullif(trim(coalesce(p_note,'')),''),
      priced_at = now(), valid_until = now() + make_interval(days => greatest(1, coalesce(p_days, 7)))
      where id = p_quote;
  end if;
end $function$;
