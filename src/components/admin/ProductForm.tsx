"use client";
/* eslint-disable @next/next/no-img-element */
import { useActionState, useState } from "react";
import { saveProduct } from "@/app/admin/actions";
import { btnGold, inp, lbl } from "./ui";

type Opt = { id: string; name: string };
type Sec = { id: string; department_id: string; name_ar: string };
export type ProductRow = {
  id?: string; name_ar?: string; name_en?: string | null; brand_id?: string | null; department_id?: string | null; section_id?: string | null;
  description?: string | null; size_label?: string | null; price?: number; compare_price?: number | null; stock?: number; sku?: string | null;
  barcode?: string | null; tag?: string | null; featured?: boolean; active?: boolean; image_url?: string | null; images?: string[];
};

export function ProductForm({ p = {}, brands, depts, sections }: { p?: ProductRow; brands: Opt[]; depts: Opt[]; sections: Sec[] }) {
  const [state, action, pending] = useActionState(saveProduct, null);
  const [dept, setDept] = useState(p.department_id ?? "");
  const [preview, setPreview] = useState<string | null>(p.image_url ?? null);
  const secs = sections.filter((s) => s.department_id === dept);
  return (
    <form action={action} className="grid gap-5 xl:grid-cols-[2fr_1fr]">
      {p.id && <input type="hidden" name="id" value={p.id} />}
      <div className="grid gap-4 rounded-3xl bg-white p-6">
        <div className="grid gap-4 sm:grid-cols-2">
          <label className={lbl}>اسم المنتج (عربي) *<input name="name_ar" required defaultValue={p.name_ar} className={inp} /></label>
          <label className={lbl}>الاسم بالإنجليزي<input name="name_en" defaultValue={p.name_en ?? ""} dir="ltr" className={inp} /></label>
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          <label className={lbl}>القسم
            <select name="department_id" value={dept} onChange={(e) => setDept(e.target.value)} className={inp}>
              <option value="">—</option>
              {depts.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
            </select>
          </label>
          <label className={lbl}>القسم الفرعي
            <select name="section_id" defaultValue={p.section_id ?? ""} key={dept} className={inp} disabled={secs.length === 0}>
              <option value="">—</option>
              {secs.map((s) => <option key={s.id} value={s.id}>{s.name_ar}</option>)}
            </select>
          </label>
          <label className={lbl}>الماركة / الشركة
            <select name="brand_id" defaultValue={p.brand_id ?? ""} className={inp}>
              <option value="">—</option>
              {brands.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
            </select>
          </label>
        </div>
        <label className={lbl}>الوصف<textarea name="description" rows={5} defaultValue={p.description ?? ""} className={`${inp} h-auto py-2.5`} /></label>
        <div className="grid gap-4 sm:grid-cols-4">
          <label className={lbl}>السعر (₪) *<input name="price" required inputMode="decimal" defaultValue={p.price ?? ""} className={inp} /></label>
          <label className={lbl}>السعر قبل الخصم<input name="compare_price" inputMode="decimal" defaultValue={p.compare_price ?? ""} className={inp} /></label>
          <label className={lbl}>المخزون<input name="stock" inputMode="numeric" defaultValue={p.stock ?? 0} className={inp} /></label>
          <label className={lbl}>الحجم<input name="size_label" defaultValue={p.size_label ?? ""} placeholder="50ml" className={inp} /></label>
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          <label className={lbl}>رمز الصنف SKU<input name="sku" defaultValue={p.sku ?? ""} dir="ltr" className={inp} /></label>
          <label className={lbl}>الباركود<input name="barcode" defaultValue={p.barcode ?? ""} dir="ltr" className={inp} /></label>
          <label className={lbl}>شارة على الكرت<input name="tag" defaultValue={p.tag ?? ""} placeholder="جديد / الأكثر طلباً / عرض" className={inp} /></label>
        </div>
      </div>
      <div className="grid content-start gap-4">
        <div className="rounded-3xl bg-white p-6">
          <h2 className="mb-3 font-display text-lg">الصورة الرئيسية</h2>
          <div className="mb-3 grid aspect-square place-items-center overflow-hidden rounded-2xl bg-[#FBF8F2]">
            {preview ? <img src={preview} alt="" className="h-full w-full object-contain" /> : <span className="text-sm text-[#6B5D4B]">لا توجد صورة</span>}
          </div>
          <input type="file" name="image" accept="image/jpeg,image/png,image/webp" onChange={(e) => { const f = e.target.files?.[0]; if (f) setPreview(URL.createObjectURL(f)); }} className="text-sm" aria-label="الصورة الرئيسية" />
          {p.image_url && <label className="mt-2 flex items-center gap-2 text-sm"><input type="checkbox" name="remove_image" /> إزالة الصورة الحالية</label>}
          <h3 className="mb-2 mt-5 text-sm font-bold">صور إضافية</h3>
          {(p.images ?? []).length > 0 && (
            <div className="mb-2 flex flex-wrap gap-2">
              {p.images!.map((u) => (
                <label key={u} className="relative">
                  <img src={u} alt="" className="h-16 w-16 rounded-xl bg-[#FBF8F2] object-contain" />
                  <input type="checkbox" name="keep_images" value={u} defaultChecked className="absolute right-1 top-1" aria-label="إبقاء الصورة" />
                </label>
              ))}
            </div>
          )}
          <input type="file" name="gallery" multiple accept="image/jpeg,image/png,image/webp" className="text-sm" aria-label="صور إضافية" />
        </div>
        <div className="grid gap-3 rounded-3xl bg-white p-6 text-sm">
          <label className="flex items-center gap-2"><input type="checkbox" name="active" defaultChecked={p.active ?? true} /> ظاهر في المتجر</label>
          <label className="flex items-center gap-2"><input type="checkbox" name="featured" defaultChecked={p.featured ?? false} /> يظهر في «الأكثر طلباً» على الرئيسية</label>
        </div>
        {state?.error && <p role="alert" className="text-sm text-[#9B2C2C]">{state.error}</p>}
        <button disabled={pending} className={`${btnGold} h-12`}>{pending ? "جارٍ الحفظ…" : "حفظ المنتج"}</button>
      </div>
    </form>
  );
}
