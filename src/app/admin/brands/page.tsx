/* eslint-disable @next/next/no-img-element */
import { deleteBrand, saveBrand } from "@/app/admin/actions";
import { ConfirmButton } from "@/components/admin/Confirm";
import { EntityForm } from "@/components/admin/EntityForm";
import { ListFilter } from "@/components/admin/ListFilter";
import { Card, Chip, PageHead, inp, lbl } from "@/components/admin/ui";
import { createServerSupabase } from "@/lib/supabase/server";

type B = { id: string; name: string; name_ar: string | null; description: string | null; website: string | null; logo_url: string | null; cover_url: string | null; sort: number; active: boolean };

type D = { id: string; name_ar: string };

function Fields({ b, depts, linked = [] }: { b?: B; depts: D[]; linked?: string[] }) {
  return (
    <>
      {b && <input type="hidden" name="id" value={b.id} />}
      <div className="grid gap-3 sm:grid-cols-2">
        <label className={lbl}>اسم الماركة (كما يظهر) *<input name="name" required defaultValue={b?.name} className={inp} /></label>
        <label className={lbl}>الاسم بالعربي<input name="name_ar" defaultValue={b?.name_ar ?? ""} className={inp} /></label>
      </div>
      <label className={lbl}>وصف قصير<input name="description" defaultValue={b?.description ?? ""} className={inp} /></label>
      <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_120px]">
        <label className={lbl}>موقع الشركة<input name="website" defaultValue={b?.website ?? ""} dir="ltr" className={inp} /></label>
        <label className={lbl}>الترتيب<input name="sort" type="number" min={0} defaultValue={b?.sort ?? 0} className={`${inp} text-center`} /></label>
      </div>
      <fieldset className="grid gap-2 text-sm text-[#6B5D4B]">
        <legend className="mb-1.5">تظهر في أقسام</legend>
        <input type="hidden" name="depts_sent" value="1" />
        <div className="flex flex-wrap gap-2">
          {depts.map((d) => (
            <label key={d.id} className="flex cursor-pointer items-center gap-2 rounded-full border border-[#D9CDB8] px-3.5 py-2 text-[#1F1A16] has-[:checked]:border-gold has-[:checked]:bg-[#F6EEDC]">
              <input type="checkbox" name="dept_ids" value={d.id} defaultChecked={linked.includes(d.id)} className="accent-[#9a7440]" /> {d.name_ar}
            </label>
          ))}
        </div>
      </fieldset>
      <div className="grid gap-3 sm:grid-cols-2">
        <label className={lbl}>الشعار<input type="file" name="logo" accept="image/*" className="text-sm" /></label>
        <label className={lbl}>صورة غلاف<input type="file" name="cover" accept="image/*" className="text-sm" /></label>
      </div>
      <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="active" defaultChecked={b?.active ?? true} /> ظاهرة في المتجر</label>
    </>
  );
}

export default async function BrandsAdmin() {
  const db = await createServerSupabase();
  const [{ data }, { data: counts }, { data: deptRows }, { data: links }] = await Promise.all([
    db.from("sn_brands").select("*").order("sort").order("name"),
    db.from("sn_products").select("brand_id").limit(10000),
    db.from("sn_departments").select("id, name_ar").order("sort"),
    db.from("sn_brand_departments").select("brand_id, department_id"),
  ]);
  const depts = (deptRows ?? []) as D[];
  const linkedOf = (id: string) => (links ?? []).filter((l) => l.brand_id === id).map((l) => l.department_id as string);
  const deptNames = (id: string) => linkedOf(id).map((x) => depts.find((d) => d.id === x)?.name_ar).filter(Boolean).join("، ");
  const n = new Map<string, number>();
  (counts ?? []).forEach((r) => r.brand_id && n.set(r.brand_id, (n.get(r.brand_id) ?? 0) + 1));
  return (
    <>
      <PageHead eyebrow="BRANDS" title="الماركات والشركات" />
      <div className="grid items-start gap-5 xl:grid-cols-[1fr_1.4fr]">
        <Card>
          <h2 className="mb-4 font-display text-xl">ماركة جديدة</h2>
          <EntityForm action={saveBrand} submit="إضافة الماركة" reset><Fields depts={depts} /></EntityForm>
        </Card>
        <ListFilter groups={depts.map((d) => ({ id: d.id, name: d.name_ar }))} placeholder="ابحث عن ماركة بالاسم…" allLabel="كل الأقسام">
          {((data ?? []) as B[]).map((b) => (
            <details key={b.id} data-search={`${b.name} ${b.name_ar ?? ""}`} data-groups={linkedOf(b.id).join(",")} className="rounded-3xl bg-white p-5">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-3">
                <span className="flex items-center gap-3">
                  {b.logo_url ? <img src={b.logo_url} alt="" className="h-10 w-16 object-contain" /> : <span className="font-serif text-xl tracking-widest">{b.name}</span>}
                  {b.logo_url && <span className="font-bold">{b.name}</span>}
                  {!b.active && <Chip>مخفية</Chip>}
                </span>
                <span className="text-end text-sm text-[#6B5D4B]">{n.get(b.id) ?? 0} منتج · تعديل{deptNames(b.id) && <span className="block text-xs text-[#8E857A]">{deptNames(b.id)}</span>}</span>
              </summary>
              <div className="mt-4 border-t border-[#EFE6D6] pt-4">
                <EntityForm action={saveBrand} submit="حفظ"><Fields b={b} depts={depts} linked={linkedOf(b.id)} /></EntityForm>
                <form action={deleteBrand} className="mt-3">
                  <input type="hidden" name="id" value={b.id} />
                  <ConfirmButton message="حذف الماركة؟ منتجاتها تبقى بدون ماركة." className="text-sm text-[#9B2C2C]">حذف الماركة</ConfirmButton>
                </form>
              </div>
            </details>
          ))}
        </ListFilter>
      </div>
    </>
  );
}
