"use client";
/* eslint-disable @next/next/no-img-element */
import { useMemo, useState } from "react";
import { inp, lbl } from "./ui";

export type OfferRow = { id: string; title: string; title_en: string | null; percent: number; scope: "products" | "brand" | "department"; brand_id: string | null; department_id: string | null; starts_at: string | null; ends_at: string | null; active: boolean; product_ids: string[] };
export type PickProduct = { id: string; name: string; brand: string | null; brand_id: string | null; price: number; image: string | null };
type Opt = { id: string; name: string };

const dayOf = (iso: string | null) => (iso ? new Date(new Date(iso).getTime() + 2 * 3600e3).toISOString().slice(0, 10) : "");
const SCOPES = [
  { v: "products", t: "منتجات مختارة" },
  { v: "brand", t: "ماركة كاملة" },
  { v: "department", t: "قسم كامل" },
] as const;

export function OfferFields({ o, products, brands, departments }: { o?: OfferRow; products: PickProduct[]; brands: Opt[]; departments: Opt[] }) {
  const [scope, setScope] = useState<OfferRow["scope"]>(o?.scope ?? "products");
  const [pct, setPct] = useState<number>(o?.percent ?? 10);
  const [picked, setPicked] = useState<Set<string>>(new Set(o?.product_ids ?? []));
  const [q, setQ] = useState("");
  const [brandFilter, setBrandFilter] = useState("");
  const [onlyPicked, setOnlyPicked] = useState(false);

  const list = useMemo(() => {
    const s = q.trim().toLowerCase();
    return products.filter((p) => (!brandFilter || p.brand_id === brandFilter) && (!onlyPicked || picked.has(p.id)) && (!s || p.name.toLowerCase().includes(s)));
  }, [products, q, brandFilter, onlyPicked, picked]);
  const shown = list.slice(0, 200);

  const toggle = (id: string) => setPicked((prev) => { const n = new Set(prev); if (n.has(id)) n.delete(id); else n.add(id); return n; });
  const selectAllShown = () => setPicked((prev) => new Set([...prev, ...list.map((p) => p.id)]));
  const after = (price: number) => Math.round(price * (1 - (Number(pct) || 0) / 100));

  return (
    <>
      {o && <input type="hidden" name="id" value={o.id} />}
      <div className="grid gap-3 sm:grid-cols-2">
        <label className={lbl}>اسم العرض *<input name="title" required defaultValue={o?.title} placeholder="عرض الشتاء" className={inp} /></label>
        <label className={lbl}>الاسم بالإنجليزي<input name="title_en" defaultValue={o?.title_en ?? ""} placeholder="Winter sale" dir="ltr" className={inp} /></label>
      </div>
      <div className="grid gap-3 sm:grid-cols-[120px_minmax(0,1fr)_minmax(0,1fr)]">
        <label className={lbl}>نسبة الخصم %<input name="percent" type="number" min={1} max={90} step="1" required value={pct} onChange={(e) => setPct(Number(e.target.value))} className={`${inp} text-center font-bold`} /></label>
        <label className={lbl}>يبدأ من (اختياري)<input name="starts_at" type="date" defaultValue={dayOf(o?.starts_at ?? null)} className={inp} /></label>
        <label className={lbl}>ينتهي في (اختياري)<input name="ends_at" type="date" defaultValue={dayOf(o?.ends_at ?? null)} className={inp} /></label>
      </div>

      <div className="grid gap-1.5 text-sm text-[#6B5D4B]">
        العرض على
        <div className="flex flex-wrap gap-2">
          {SCOPES.map((s) => (
            <label key={s.v} className={`cursor-pointer rounded-full border px-4 py-2 text-sm ${scope === s.v ? "border-gold bg-gold font-bold text-ink" : "border-[#D9CDB8] text-[#1F1A16]"}`}>
              <input type="radio" name="scope" value={s.v} checked={scope === s.v} onChange={() => setScope(s.v)} className="sr-only" />
              {s.t}
            </label>
          ))}
        </div>
      </div>

      {scope === "brand" && (
        <label className={lbl}>الماركة<select name="brand_id" defaultValue={o?.brand_id ?? ""} className={inp}><option value="">— اختر —</option>{brands.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}</select></label>
      )}
      {scope === "department" && (
        <label className={lbl}>القسم<select name="department_id" defaultValue={o?.department_id ?? ""} className={inp}><option value="">— اختر —</option>{departments.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}</select></label>
      )}
      {scope === "products" && (
        <div className="grid gap-2 rounded-2xl border border-[#EFE6D6] p-3">
          {[...picked].map((id) => <input key={id} type="hidden" name="product_ids" value={id} />)}
          <div className="grid gap-2 sm:grid-cols-[minmax(0,1fr)_160px]">
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="ابحث باسم المنتج…" className={inp} />
            <select value={brandFilter} onChange={(e) => setBrandFilter(e.target.value)} className={inp}><option value="">كل الماركات</option>{brands.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}</select>
          </div>
          <div className="flex flex-wrap items-center gap-3 text-sm">
            <b className="text-[#1F1A16]">مختار: {picked.size}</b>
            <button type="button" onClick={selectAllShown} className="text-gold-3 underline">اختيار كل النتائج ({list.length})</button>
            <button type="button" onClick={() => setPicked(new Set())} className="text-[#9B2C2C] underline">إلغاء الكل</button>
            <label className="ms-auto flex items-center gap-1.5"><input type="checkbox" checked={onlyPicked} onChange={(e) => setOnlyPicked(e.target.checked)} /> المختار فقط</label>
          </div>
          <div className="max-h-80 divide-y divide-[#F2EBDF] overflow-y-auto rounded-xl bg-[#FBF8F2]">
            {shown.map((p) => (
              <label key={p.id} className="flex cursor-pointer items-center gap-3 px-3 py-2 hover:bg-white">
                <input type="checkbox" checked={picked.has(p.id)} onChange={() => toggle(p.id)} />
                <span className="h-9 w-9 shrink-0 overflow-hidden rounded-lg bg-white">{p.image && <img src={p.image} alt="" className="h-full w-full object-contain" />}</span>
                <span className="min-w-0 flex-1 truncate text-sm text-[#1F1A16]" dir="auto">{p.name}<span className="block text-xs text-[#8E857A]">{p.brand}</span></span>
                <span className="shrink-0 text-sm" dir="ltr"><s className="text-[#8E857A]">{p.price}₪</s> <b className="text-[#b3413d]">{after(p.price)}₪</b></span>
              </label>
            ))}
            {list.length > shown.length && <p className="p-3 text-center text-xs text-[#8E857A]">يظهر أول 200 — استخدم البحث أو فلتر الماركة</p>}
            {list.length === 0 && <p className="p-3 text-center text-sm text-[#8E857A]">لا نتائج</p>}
          </div>
        </div>
      )}
      <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="active" defaultChecked={o?.active ?? true} /> العرض مفعّل</label>
    </>
  );
}
