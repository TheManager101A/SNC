/* eslint-disable @next/next/no-img-element */
import { deleteBanner, saveBanner, saveHeroProducts } from "@/app/admin/actions";
import { ConfirmButton } from "@/components/admin/Confirm";
import { EntityForm } from "@/components/admin/EntityForm";
import { Card, Chip, PageHead, inp, lbl } from "@/components/admin/ui";
import { createServerSupabase } from "@/lib/supabase/server";

type Tr = { [k: string]: string | null };
type B = Tr & { id: string; kicker: string | null; title: string; subtitle: string | null; accent: string | null; cta: string | null; image_url: string | null; link: string | null; sort: number; active: boolean };

const LANGS = [
  { k: "en", t: "English", dir: "ltr" },
  { k: "ru", t: "Русский", dir: "ltr" },
  { k: "he", t: "עברית", dir: "rtl" },
] as const;

function Fields({ b }: { b?: B }) {
  return (
    <>
      {b && <input type="hidden" name="id" value={b.id} />}
      <label className={lbl}>سطر صغير فوق العنوان<input name="kicker" defaultValue={b?.kicker ?? ""} placeholder="NEW ARRIVALS" className={inp} /></label>
      <div className="grid gap-3 sm:grid-cols-2">
        <label className={lbl}>العنوان *<input name="title" required defaultValue={b?.title} placeholder="جمالٌ احترافي" className={inp} /></label>
        <label className={lbl}>السطر الذهبي المتحرك تحت العنوان<input name="accent" defaultValue={b?.accent ?? ""} placeholder="بمعايير الصالونات" className={inp} /></label>
      </div>
      <label className={lbl}>النص<textarea name="subtitle" rows={2} defaultValue={b?.subtitle ?? ""} className={`${inp} h-auto py-2.5`} /></label>
      <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_110px]">
        <label className={lbl}>نص الزر<input name="cta" defaultValue={b?.cta ?? ""} placeholder="تسوّق الآن" className={inp} /></label>
        <label className={lbl}>رابط الزر<input name="link" defaultValue={b?.link ?? ""} placeholder="/shop/skin" dir="ltr" className={inp} /></label>
        <label className={lbl}>الترتيب<input name="sort" type="number" min={0} defaultValue={b?.sort ?? 0} className={`${inp} text-center`} /></label>
      </div>
      <details className="rounded-2xl border border-[#EFE6D6] p-3">
        <summary className="cursor-pointer text-sm font-bold text-[#6B5D4B]">الترجمات (إنجليزي، روسي، عبري)</summary>
        <div className="mt-3 grid gap-4">
          {LANGS.map((l) => (
            <div key={l.k} className="grid gap-2 sm:grid-cols-2" dir={l.dir}>
              <p className="text-xs font-bold text-[#8E857A] sm:col-span-2">{l.t}</p>
              <input name={`title_${l.k}`} defaultValue={b?.[`title_${l.k}`] ?? ""} placeholder="Title" aria-label={`العنوان ${l.t}`} className={inp} />
              <input name={`accent_${l.k}`} defaultValue={b?.[`accent_${l.k}`] ?? ""} placeholder="Gold line" aria-label={`السطر الذهبي ${l.t}`} className={inp} />
              <input name={`subtitle_${l.k}`} defaultValue={b?.[`subtitle_${l.k}`] ?? ""} placeholder="Text" aria-label={`النص ${l.t}`} className={inp} />
              <input name={`cta_${l.k}`} defaultValue={b?.[`cta_${l.k}`] ?? ""} placeholder="Button" aria-label={`نص الزر ${l.t}`} className={inp} />
            </div>
          ))}
        </div>
      </details>
      <div className="flex flex-wrap items-center gap-4">
        {b?.image_url && <img src={b.image_url} alt="" className="h-16 w-28 rounded-xl object-cover" />}
        <label className={`${lbl} flex-1`}>صورة الخلفية (اختياري)<input type="file" name="image" accept="image/*" className="text-sm" /></label>
        {b?.image_url && <label className="flex items-center gap-2 text-sm text-[#9B2C2C]"><input type="checkbox" name="remove_image" /> إزالة الصورة</label>}
      </div>
      <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="active" defaultChecked={b?.active ?? true} /> ظاهر</label>
    </>
  );
}

type P = { id: string; name_en: string | null; name_ar: string; image_url: string | null; brand: { name: string } | null };

function StageFields({ products, s }: { products: P[]; s: Record<string, string> }) {
  const byId = new Map(products.map((p) => [p.id, p]));
  return (
    <div className="grid gap-4 md:grid-cols-3">
      {[1, 2, 3].map((n) => {
        const pid = s[`hero_p${n}_product`] ?? "";
        const custom = s[`hero_p${n}_image`] ?? "";
        const shown = custom || byId.get(pid)?.image_url || "";
        return (
          <div key={n} className="grid content-start gap-3 rounded-2xl border border-[#EFE6D6] p-4">
            <div className="flex items-center gap-3">
              <span className="grid h-20 w-20 shrink-0 place-items-center overflow-hidden rounded-xl bg-[radial-gradient(circle,#fff,#efe6d6)]">
                {shown ? <img src={shown} alt="" className="h-full w-full object-contain mix-blend-multiply" /> : <span className="text-xs text-[#8E857A]">افتراضي</span>}
              </span>
              <b className="font-display text-lg">المنتج {n}</b>
            </div>
            <label className={lbl}>اختر منتجاً من المتجر
              <select name={`p${n}_product`} defaultValue={pid} className={inp}>
                <option value="">— العبوة المرسومة الافتراضية —</option>
                {products.map((p) => <option key={p.id} value={p.id}>{p.brand?.name ? `${p.brand.name} · ` : ""}{p.name_en || p.name_ar}</option>)}
              </select>
            </label>
            <label className={lbl}>أو ارفع صورة خاصة (PNG شفاف أفضل)<input type="file" name={`p${n}_image`} accept="image/*" className="text-sm" /></label>
            {custom && <label className="flex items-center gap-2 text-sm text-[#9B2C2C]"><input type="checkbox" name={`p${n}_remove`} /> إزالة الصورة الخاصة</label>}
          </div>
        );
      })}
    </div>
  );
}

export default async function BannersAdmin() {
  const db = await createServerSupabase();
  const [{ data }, { data: prods }, { data: sets }] = await Promise.all([
    db.from("sn_banners").select("*").order("sort"),
    db.from("sn_products").select("id, name_en, name_ar, image_url, brand:sn_brands(name)").eq("active", true).not("image_url", "is", null).order("name_en").limit(5000),
    db.from("sn_settings").select("key, value").like("key", "hero_p%"),
  ]);
  const settings = Object.fromEntries((sets ?? []).map((r) => [r.key, r.value ?? ""]));
  return (
    <>
      <PageHead eyebrow="BANNERS" title="بنرات الواجهة" />
      <p className="mb-5 max-w-3xl text-sm text-[#6B5D4B]">البنرات تظهر في واجهة المتجر الرئيسية وتتبدّل تلقائياً بحركة، بجانب شعار ستار نيشن المتحرك. عدّل النص والزر والصورة لكل بنر، أو أضف بنرات جديدة.</p>

      <Card className="mb-5">
        <h2 className="font-display text-xl">منتجات الشعار المتحرك</h2>
        <p className="mb-4 mt-1 text-sm text-[#6B5D4B]">ثلاث منتجات تطفو حول شعار الشركة في الواجهة. اختر منتجاً من المتجر (تظهر صورته ويصير قابلاً للضغط) أو ارفع صورة خاصة، وغيّرها متى شئت.</p>
        <EntityForm action={saveHeroProducts} submit="حفظ المنتجات"><StageFields products={(prods ?? []) as unknown as P[]} s={settings} /></EntityForm>
      </Card>

      <div className="grid items-start gap-5 xl:grid-cols-[1fr_1.4fr]">
        <Card><h2 className="mb-4 font-display text-xl">بنر جديد</h2><EntityForm action={saveBanner} submit="إضافة البنر" reset><Fields /></EntityForm></Card>
        <div className="grid gap-3">
          {((data ?? []) as B[]).map((b) => (
            <details key={b.id} className="overflow-hidden rounded-3xl bg-white">
              <summary className="flex cursor-pointer list-none items-center gap-4 p-4">
                <span className="grid h-16 w-28 shrink-0 place-items-center overflow-hidden rounded-xl bg-ink text-center font-serif text-[10px] tracking-widest text-gold">{b.image_url ? <img src={b.image_url} alt="" className="h-full w-full object-cover" /> : b.kicker}</span>
                <span className="flex-1"><b>{b.title}</b>{b.accent && <span className="text-gold-3"> {b.accent}</span>}<span className="line-clamp-1 block text-sm text-[#6B5D4B]">{b.subtitle}</span></span>
                {!b.active && <Chip>مخفي</Chip>}
                <span className="text-sm text-[#6B5D4B]">تعديل</span>
              </summary>
              <div className="border-t border-[#EFE6D6] p-5">
                <EntityForm action={saveBanner} submit="حفظ"><Fields b={b} /></EntityForm>
                <form action={deleteBanner} className="mt-3"><input type="hidden" name="id" value={b.id} /><ConfirmButton message="حذف البنر؟" className="text-sm text-[#9B2C2C]">حذف البنر</ConfirmButton></form>
              </div>
            </details>
          ))}
        </div>
      </div>
    </>
  );
}
