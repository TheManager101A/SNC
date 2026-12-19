/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { deleteDemoProducts, toggleProduct } from "@/app/admin/actions";
import { ConfirmButton } from "@/components/admin/Confirm";
import { Card, Chip, PageHead, btnLine, inp } from "@/components/admin/ui";
import { money } from "@/lib/format";
import { createServerSupabase } from "@/lib/supabase/server";

export default async function ProductsAdmin({ searchParams }: { searchParams: Promise<{ q?: string; d?: string; low?: string; saved?: string }> }) {
  const sp = await searchParams;
  const db = await createServerSupabase();
  let q = db.from("sn_products").select("id, slug, name_ar, price, stock, active, featured, is_demo, image_url, source, source_price, brand:sn_brands(name), department:sn_departments(name_ar)").order("created_at", { ascending: false }).limit(1000);
  if (sp.q) q = q.or(`name_ar.ilike.%${sp.q.replace(/[%,()]/g, " ")}%,name_en.ilike.%${sp.q.replace(/[%,()]/g, " ")}%,barcode.eq.${sp.q.replace(/[%,()]/g, "")}`);
  if (sp.d) q = q.eq("department_id", sp.d);
  if (sp.low) q = q.lte("stock", 5);
  const [{ data }, { data: depts }] = await Promise.all([q, db.from("sn_departments").select("id, name_ar").order("sort")]);
  const rows = (data ?? []) as unknown as { id: string; slug: string; name_ar: string; price: number; stock: number; active: boolean; featured: boolean; is_demo: boolean; image_url: string | null; source: string | null; source_price: number | null; brand: { name: string } | null; department: { name_ar: string } | null }[];
  const demo = rows.filter((r) => r.is_demo).length;
  return (
    <>
      <PageHead eyebrow="PRODUCTS" title="المنتجات" action={{ href: "/admin/products/new", t: "+ إضافة منتج" }} />
      {sp.saved && <p className="mb-4 rounded-2xl bg-[#E5F0E7] p-3 text-sm text-[#2F6B3A]">تم حفظ المنتج ✓</p>}
      <form className="mb-5 flex flex-wrap gap-2">
        <label className="sr-only" htmlFor="pq">بحث</label>
        <input id="pq" name="q" defaultValue={sp.q} placeholder="ابحث بالاسم أو الباركود" className={`${inp} min-w-64 bg-white`} />
        <label className="sr-only" htmlFor="pd">القسم</label>
        <select id="pd" name="d" defaultValue={sp.d ?? ""} className={`${inp} bg-white`}>
          <option value="">كل الأقسام</option>
          {(depts ?? []).map((d) => <option key={d.id} value={d.id}>{d.name_ar}</option>)}
        </select>
        <button className={btnLine}>تصفية</button>
      </form>
      {demo > 0 && (
        <form action={deleteDemoProducts} className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-gold/50 bg-gold/15 p-4 text-sm">
          <span>{demo} منتجات تجريبية (للعرض فقط). احذفها عند إضافة البضاعة الحقيقية.</span>
          <ConfirmButton message="حذف كل المنتجات التجريبية؟" className="rounded-full bg-ink px-4 py-2 text-cream">حذف المنتجات التجريبية</ConfirmButton>
        </form>
      )}
      <Card className="overflow-x-auto p-2">
        <table className="w-full min-w-[760px] text-sm">
          <thead><tr className="text-right text-[#6B5D4B]"><th className="p-3 font-medium">المنتج</th><th className="font-medium">الماركة</th><th className="font-medium">القسم</th><th className="font-medium">السعر</th><th className="font-medium">المخزون</th><th className="font-medium">الحالة</th><th /></tr></thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id} className="border-t border-[#EFE6D6] hover:bg-[#FBF8F2]">
                <td className="p-3">
                  <Link href={`/admin/products/${r.id}`} className="flex items-center gap-3">
                    <span className="grid h-11 w-11 shrink-0 place-items-center overflow-hidden rounded-xl bg-[#F6F0E4]">{r.image_url ? <img src={r.image_url} alt="" className="h-full w-full object-contain" /> : <span className="text-[10px] text-[#6B5D4B]">بدون</span>}</span>
                    <span className="font-medium" dir="auto">{r.name_ar}</span>
                    {r.is_demo && <Chip>تجريبي</Chip>}
                    {r.featured && <Chip tone="gold">مميز</Chip>}
                  </Link>
                </td>
                <td>{r.brand?.name ?? "—"}</td>
                <td>{r.department?.name_ar ?? "—"}</td>
                <td className="font-serif text-base">{money(r.price)}{r.source_price != null && <span className="block font-sans text-[11px] text-[#6B5D4B]" dir="ltr">${r.source_price}</span>}</td>
                <td className={r.stock <= 5 ? "font-bold text-[#9B2C2C]" : ""}>{r.stock}</td>
                <td>
                  <form action={toggleProduct}>
                    <input type="hidden" name="id" value={r.id} />
                    <input type="hidden" name="active" value={String(!r.active)} />
                    <button className="text-xs">{r.active ? <Chip tone="dark">ظاهر</Chip> : <Chip>مخفي</Chip>}</button>
                  </form>
                </td>
                <td className="text-left"><Link href={`/p/${r.slug}`} target="_blank" className="text-xs text-gold-3">عرض ↗</Link></td>
              </tr>
            ))}
          </tbody>
        </table>
        {rows.length === 0 && <p className="p-6 text-center text-[#6B5D4B]">لا توجد منتجات.</p>}
      </Card>
    </>
  );
}
