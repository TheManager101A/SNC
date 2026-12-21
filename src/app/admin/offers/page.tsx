import { deleteOffer, saveOffer, toggleOffer } from "@/app/admin/actions";
import { ConfirmButton } from "@/components/admin/Confirm";
import { EntityForm } from "@/components/admin/EntityForm";
import { OfferFields, type OfferRow, type PickProduct } from "@/components/admin/OfferFields";
import { Card, Chip, PageHead } from "@/components/admin/ui";
import { createServerSupabase } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

type Raw = Omit<OfferRow, "product_ids"> & { sn_offer_products: { product_id: string }[] };

function status(o: OfferRow) {
  const now = Date.now();
  if (!o.active) return { t: "موقوف", tone: "sand" as const };
  if (o.starts_at && new Date(o.starts_at).getTime() > now) return { t: "مجدول", tone: "blue" as const };
  if (o.ends_at && new Date(o.ends_at).getTime() <= now) return { t: "منتهي", tone: "red" as const };
  return { t: "فعّال الآن", tone: "gold" as const };
}
const d = (iso: string | null) => (iso ? new Date(iso).toLocaleDateString("ar-PS-u-nu-latn", { timeZone: "Asia/Jerusalem", day: "numeric", month: "short", year: "numeric" }) : null);

export default async function OffersAdmin() {
  const db = await createServerSupabase();
  const [{ data: offers }, { data: prods }, { data: brands }, { data: depts }] = await Promise.all([
    db.from("sn_offers").select("*, sn_offer_products(product_id)").order("created_at", { ascending: false }),
    db.from("sn_products").select("id, name_en, name_ar, price, image_url, brand_id, brand:sn_brands(name)").eq("active", true).order("name_en").limit(5000),
    db.from("sn_brands").select("id, name").order("sort").order("name"),
    db.from("sn_departments").select("id, name_ar").order("sort"),
  ]);
  const products: PickProduct[] = (prods ?? []).map((p) => ({ id: p.id, name: p.name_en || p.name_ar, brand: (p.brand as unknown as { name: string } | null)?.name ?? null, brand_id: p.brand_id, price: Number(p.price), image: p.image_url }));
  const B = (brands ?? []).map((b) => ({ id: b.id, name: b.name }));
  const D = (depts ?? []).map((x) => ({ id: x.id, name: x.name_ar }));
  const rows: OfferRow[] = ((offers ?? []) as Raw[]).map(({ sn_offer_products, ...o }) => ({ ...o, percent: Number(o.percent), product_ids: sn_offer_products.map((x) => x.product_id) }));
  const target = (o: OfferRow) => o.scope === "brand" ? `ماركة ${B.find((b) => b.id === o.brand_id)?.name ?? ""}` : o.scope === "department" ? `قسم ${D.find((x) => x.id === o.department_id)?.name ?? ""}` : `${o.product_ids.length} منتج`;

  return (
    <>
      <PageHead eyebrow="OFFERS" title="العروض والخصومات" />
      <p className="mb-5 max-w-3xl text-sm text-[#6B5D4B]">حدّد نسبة خصم على منتجات مختارة أو ماركة كاملة أو قسم كامل. الأسعار في المتجر والسلة والطلبات تتغيّر تلقائياً حسب النسبة طول فترة العرض، وترجع لسعرها الأصلي لما ينتهي أو توقفه. إذا انطبق أكثر من عرض على نفس المنتج يُحسب الخصم الأكبر.</p>
      <div className="grid items-start gap-5 xl:grid-cols-[1.3fr_1fr]">
        <Card><h2 className="mb-4 font-display text-xl">عرض جديد</h2><EntityForm action={saveOffer} submit="إضافة العرض" reset><OfferFields products={products} brands={B} departments={D} /></EntityForm></Card>
        <div className="grid gap-3">
          {rows.length === 0 && <Card><p className="text-sm text-[#6B5D4B]">لا توجد عروض بعد.</p></Card>}
          {rows.map((o) => {
            const st = status(o);
            return (
              <details key={o.id} className="overflow-hidden rounded-3xl bg-white">
                <summary className="flex cursor-pointer list-none items-center gap-4 p-4">
                  <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-[#b3413d] text-lg font-bold text-white" dir="ltr">-{o.percent}%</span>
                  <span className="min-w-0 flex-1"><b>{o.title}</b><span className="block text-sm text-[#6B5D4B]">{target(o)}{(o.starts_at || o.ends_at) && ` · ${d(o.starts_at) ?? "الآن"} ← ${d(o.ends_at) ?? "مفتوح"}`}</span></span>
                  <Chip tone={st.tone}>{st.t}</Chip>
                </summary>
                <div className="border-t border-[#EFE6D6] p-5">
                  <EntityForm action={saveOffer} submit="حفظ"><OfferFields o={o} products={products} brands={B} departments={D} /></EntityForm>
                  <div className="mt-3 flex flex-wrap gap-4">
                    <form action={toggleOffer}><input type="hidden" name="id" value={o.id} /><input type="hidden" name="active" value={o.active ? "0" : "1"} /><button className="text-sm text-gold-3 underline">{o.active ? "إيقاف العرض" : "تفعيل العرض"}</button></form>
                    <form action={deleteOffer}><input type="hidden" name="id" value={o.id} /><ConfirmButton message="حذف العرض؟ الأسعار بترجع لأصلها." className="text-sm text-[#9B2C2C]">حذف العرض</ConfirmButton></form>
                  </div>
                </div>
              </details>
            );
          })}
        </div>
      </div>
    </>
  );
}
