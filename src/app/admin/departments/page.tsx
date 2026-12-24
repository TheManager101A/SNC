/* eslint-disable @next/next/no-img-element */
import { deleteSection, saveDepartment, saveSection } from "@/app/admin/actions";
import { ConfirmButton } from "@/components/admin/Confirm";
import { Card, PageHead, btnGold, btnLine, inp, lbl } from "@/components/admin/ui";
import { createServerSupabase } from "@/lib/supabase/server";

export default async function DepartmentsAdmin() {
  const db = await createServerSupabase();
  const [{ data: depts }, { data: secs }] = await Promise.all([db.from("sn_departments").select("*").order("sort"), db.from("sn_sections").select("*").order("sort")]);
  return (
    <>
      <PageHead eyebrow="DEPARTMENTS" title="الأقسام والأقسام الفرعية" />
      <div className="grid gap-4">
        {(depts ?? []).map((d) => (
          <Card key={d.id}>
            <form action={saveDepartment} className="grid items-end gap-3 md:grid-cols-[1fr_1fr_2fr_90px_90px_auto_auto]">
              <input type="hidden" name="id" value={d.id} />
              <div className="flex flex-wrap items-center gap-4 md:col-span-7">
                <span className="relative h-24 w-40 shrink-0 overflow-hidden rounded-2xl border border-[#EFE6D6] bg-[#F6F0E4]">
                  {d.image_url ? <img src={d.image_url} alt="" className="h-full w-full object-cover" /> : <span className="grid h-full place-items-center text-xs text-[#8E857A]">بدون صورة</span>}
                </span>
                <label className={`${lbl} min-w-[220px] flex-1`}>صورة القسم (تظهر في واجهة المتجر)<input type="file" name="image" accept="image/*" className="text-sm" /></label>
                {d.image_url && <label className="flex items-center gap-2 text-sm text-[#9B2C2C]"><input type="checkbox" name="remove_image" /> إزالة الصورة</label>}
              </div>
              <label className={lbl}>الاسم<input name="name_ar" defaultValue={d.name_ar} className={inp} /></label>
              <label className={lbl}>English<input name="name_en" defaultValue={d.name_en} dir="ltr" className={inp} /></label>
              <label className={lbl}>وصف قصير<input name="tagline" defaultValue={d.tagline ?? ""} className={inp} /></label>
              <label className={lbl}>اللون<input type="color" name="accent" defaultValue={d.accent} className={`${inp} p-1`} /></label>
              <label className={lbl}>ترتيب<input name="sort" type="number" min={0} defaultValue={d.sort} className={`${inp} text-center`} /></label>
              <label className="flex h-11 items-center gap-2 text-sm"><input type="checkbox" name="active" defaultChecked={d.active} /> ظاهر</label>
              <button className={btnLine}>حفظ</button>
            </form>
            <div className="mt-4 flex flex-wrap gap-2 border-t border-[#EFE6D6] pt-4">
              {(secs ?? []).filter((s) => s.department_id === d.id).map((s) => (
                <form key={s.id} action={deleteSection} className="flex items-center gap-1 rounded-full bg-[#F6F0E4] py-1 pe-1 ps-3 text-sm">
                  {s.name_ar}
                  <input type="hidden" name="id" value={s.id} />
                  <ConfirmButton message={`حذف القسم الفرعي «${s.name_ar}»؟`} className="grid h-7 w-7 place-items-center rounded-full hover:bg-white">×</ConfirmButton>
                </form>
              ))}
              <form action={saveSection} className="flex flex-wrap gap-1">
                <input type="hidden" name="department_id" value={d.id} />
                <label className="sr-only" htmlFor={`ns-${d.id}`}>قسم فرعي جديد</label>
                <input id={`ns-${d.id}`} name="name_ar" placeholder="+ قسم فرعي" className={`${inp} h-9 w-40`} />
                <input name="name_en" placeholder="English" dir="ltr" className={`${inp} h-9 w-28`} aria-label="الاسم بالإنجليزي" />
                <button className="h-9 rounded-full bg-ink px-3 text-sm text-cream">إضافة</button>
              </form>
            </div>
          </Card>
        ))}
        <Card>
          <h2 className="mb-3 font-display text-xl">قسم رئيسي جديد</h2>
          <form action={saveDepartment} className="grid items-end gap-3 md:grid-cols-[1fr_1fr_2fr_auto]">
            <label className={`${lbl} md:col-span-4`}>صورة القسم<input type="file" name="image" accept="image/*" className="text-sm" /></label>
            <label className={lbl}>الاسم<input name="name_ar" required className={inp} /></label>
            <label className={lbl}>English<input name="name_en" required dir="ltr" className={inp} /></label>
            <label className={lbl}>وصف قصير<input name="tagline" className={inp} /></label>
            <input type="hidden" name="active" value="on" />
            <button className={btnGold}>إضافة القسم</button>
          </form>
        </Card>
      </div>
    </>
  );
}
