/* eslint-disable @next/next/no-img-element */
import { deleteBanner, saveBanner } from "@/app/admin/actions";
import { ConfirmButton } from "@/components/admin/Confirm";
import { EntityForm } from "@/components/admin/EntityForm";
import { Card, Chip, PageHead, inp, lbl } from "@/components/admin/ui";
import { createServerSupabase } from "@/lib/supabase/server";

type B = { id: string; kicker: string | null; title: string; subtitle: string | null; image_url: string | null; link: string | null; sort: number; active: boolean };

function Fields({ b }: { b?: B }) {
  return (
    <>
      {b && <input type="hidden" name="id" value={b.id} />}
      <label className={lbl}>سطر صغير فوق العنوان<input name="kicker" defaultValue={b?.kicker ?? ""} placeholder="NEW ARRIVALS" className={inp} /></label>
      <label className={lbl}>العنوان *<input name="title" required defaultValue={b?.title} className={inp} /></label>
      <label className={lbl}>النص<input name="subtitle" defaultValue={b?.subtitle ?? ""} className={inp} /></label>
      <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_120px]">
        <label className={lbl}>الرابط<input name="link" defaultValue={b?.link ?? ""} placeholder="/shop/skin" dir="ltr" className={inp} /></label>
        <label className={lbl}>الترتيب<input name="sort" type="number" min={0} defaultValue={b?.sort ?? 0} className={`${inp} text-center`} /></label>
      </div>
      <label className={lbl}>صورة الخلفية<input type="file" name="image" accept="image/*" className="text-sm" /></label>
      <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="active" defaultChecked={b?.active ?? true} /> ظاهر</label>
    </>
  );
}

export default async function BannersAdmin() {
  const db = await createServerSupabase();
  const { data } = await db.from("sn_banners").select("*").order("sort");
  return (
    <>
      <PageHead eyebrow="BANNERS" title="بنرات الواجهة" />
      <p className="mb-5 max-w-3xl text-sm text-[#6B5D4B]">البنرات تظهر في واجهة المتجر الرئيسية وتتبدّل تلقائياً بحركة، بجانب شعار ستار نيشن المتحرك. إذا لم تُضف بنرات يظهر العرض الافتراضي.</p>
      <div className="grid items-start gap-5 xl:grid-cols-[1fr_1.4fr]">
        <Card><h2 className="mb-4 font-display text-xl">بنر جديد</h2><EntityForm action={saveBanner} submit="إضافة البنر" reset><Fields /></EntityForm></Card>
        <div className="grid gap-3">
          {((data ?? []) as B[]).map((b) => (
            <details key={b.id} className="overflow-hidden rounded-3xl bg-white">
              <summary className="flex cursor-pointer list-none items-center gap-4 p-4">
                <span className="h-16 w-28 shrink-0 overflow-hidden rounded-xl bg-ink">{b.image_url && <img src={b.image_url} alt="" className="h-full w-full object-cover" />}</span>
                <span className="flex-1"><b>{b.title}</b><span className="block text-sm text-[#6B5D4B]">{b.subtitle}</span></span>
                {!b.active && <Chip>مخفي</Chip>}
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
