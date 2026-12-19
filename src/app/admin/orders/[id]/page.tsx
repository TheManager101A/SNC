import Link from "next/link";
import { notFound } from "next/navigation";
import { setOrderStatus } from "@/app/admin/actions";
import { Card, Chip, orderTone } from "@/components/admin/ui";
import { ORDER_STATUS, dateAr, money } from "@/lib/format";
import { createServerSupabase } from "@/lib/supabase/server";

export default async function OrderPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const db = await createServerSupabase();
  const { data: o } = await db.from("sn_orders").select("*, sn_order_items(id, name, unit_price, qty, line_total)").eq("id", id).maybeSingle();
  if (!o) notFound();
  return (
    <>
      <Link href="/admin/orders" className="text-sm text-gold-3">→ كل الطلبات</Link>
      <div className="mb-6 mt-2 flex flex-wrap items-center gap-4">
        <h1 className="font-display text-[34px]">طلب #{o.number}</h1>
        <Chip tone={orderTone(o.status)}>{ORDER_STATUS[o.status]}</Chip>
        {o.source === "quote" && <Chip tone="dark">من عرض سعر جملة</Chip>}
      </div>
      <div className="grid gap-5 xl:grid-cols-[1fr_2fr]">
        <Card>
          <h2 className="mb-4 font-display text-xl">العميل</h2>
          <dl className="grid gap-3 text-sm">
            <div><dt className="text-[#6B5D4B]">الاسم</dt><dd className="text-base font-bold">{o.customer_name}</dd></div>
            <div><dt className="text-[#6B5D4B]">الجوال</dt><dd><a href={`tel:${o.phone}`} dir="ltr" className="underline">{o.phone}</a></dd></div>
            <div><dt className="text-[#6B5D4B]">المدينة / العنوان</dt><dd>{o.city}{o.address ? ` — ${o.address}` : ""}</dd></div>
            <div><dt className="text-[#6B5D4B]">التاريخ</dt><dd>{dateAr(o.created_at)}</dd></div>
            {o.notes && <div><dt className="text-[#6B5D4B]">ملاحظات</dt><dd className="rounded-xl bg-[#FBF8F2] p-3">{o.notes}</dd></div>}
          </dl>
          <h3 className="mb-3 mt-6 border-t border-[#EFE6D6] pt-5 font-display text-lg">تغيير الحالة</h3>
          <div className="flex flex-wrap gap-2">
            {Object.entries(ORDER_STATUS).map(([k, t]) => (
              <form key={k} action={setOrderStatus}>
                <input type="hidden" name="id" value={o.id} />
                <input type="hidden" name="status" value={k} />
                <button className={`rounded-full px-4 py-2 text-sm ${o.status === k ? "bg-ink text-gold" : "border border-[#D9CDB8] hover:border-gold"}`}>{t}</button>
              </form>
            ))}
          </div>
        </Card>
        <Card className="overflow-x-auto">
          <h2 className="mb-4 font-display text-xl">الأصناف</h2>
          <table className="w-full min-w-[520px] text-sm">
            <thead><tr className="text-right text-[#6B5D4B]"><th className="p-2 font-medium">المنتج</th><th className="font-medium">السعر</th><th className="font-medium">الكمية</th><th className="font-medium">المجموع</th></tr></thead>
            <tbody>
              {o.sn_order_items.map((i: { id: string; name: string; unit_price: number; qty: number; line_total: number }) => (
                <tr key={i.id} className="border-t border-[#EFE6D6]"><td className="p-2">{i.name}</td><td>{money(i.unit_price)}</td><td>{i.qty}</td><td className="font-serif">{money(i.line_total)}</td></tr>
              ))}
            </tbody>
          </table>
          <div className="mt-5 grid justify-end gap-1 border-t border-[#EFE6D6] pt-4 text-left text-sm">
            <div>المجموع الفرعي: {money(o.subtotal)}</div>
            <div>التوصيل: {money(o.delivery_fee)}</div>
            <div className="font-serif text-3xl">{money(o.total)}</div>
          </div>
        </Card>
      </div>
    </>
  );
}
