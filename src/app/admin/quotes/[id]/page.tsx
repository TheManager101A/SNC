import Link from "next/link";
import { notFound } from "next/navigation";
import { rejectQuote } from "@/app/admin/actions";
import { PriceForm } from "@/components/admin/PriceForm";
import { Card, Chip, btnLine, inp, quoteTone } from "@/components/admin/ui";
import { QUOTE_STATUS, dateAr } from "@/lib/format";
import { createServerSupabase } from "@/lib/supabase/server";

export default async function QuotePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const db = await createServerSupabase();
  const { data: q } = await db.from("sn_quotes").select("*, sn_quote_items(id, name, qty, retail_price, wholesale_price)").eq("id", id).maybeSingle();
  if (!q) notFound();
  const locked = !["submitted", "priced"].includes(q.status);
  return (
    <>
      <Link href="/admin/quotes" className="text-sm text-gold-3">→ كل الطلبات</Link>
      <div className="mb-6 mt-2 flex flex-wrap items-center gap-4">
        <h1 className="font-display text-[34px]">تسعير طلب #Q-{q.number}</h1>
        <Chip tone={quoteTone(q.status)}>{QUOTE_STATUS[q.status]}</Chip>
      </div>
      <div className="grid gap-5 xl:grid-cols-[1fr_2fr]">
        <Card>
          <h2 className="mb-4 font-display text-xl">التاجر</h2>
          <dl className="grid gap-3 text-sm">
            <div><dt className="text-[#6B5D4B]">الصالون / المحل</dt><dd className="text-base font-bold">{q.shop_name}</dd></div>
            <div><dt className="text-[#6B5D4B]">المسؤول</dt><dd>{q.contact_name}</dd></div>
            <div><dt className="text-[#6B5D4B]">الجوال</dt><dd><a href={`tel:${q.phone}`} dir="ltr" className="underline">{q.phone}</a> · <a href={`https://wa.me/${q.phone.replace(/\D/g, "").replace(/^0/, "970")}`} target="_blank" rel="noreferrer" className="text-gold-3">واتساب</a></dd></div>
            <div><dt className="text-[#6B5D4B]">المدينة / العنوان</dt><dd>{q.city}{q.address ? ` — ${q.address}` : ""}</dd></div>
            <div><dt className="text-[#6B5D4B]">تاريخ الطلب</dt><dd>{dateAr(q.created_at)}</dd></div>
            {q.notes && <div><dt className="text-[#6B5D4B]">ملاحظة التاجر</dt><dd className="rounded-xl bg-[#FBF8F2] p-3">{q.notes}</dd></div>}
            {q.order_id && <div><dt className="text-[#6B5D4B]">الطلب الناتج</dt><dd><Link href={`/admin/orders/${q.order_id}`} className="font-bold underline">فتح الطلب</Link></dd></div>}
          </dl>
          {!locked && (
            <form action={rejectQuote} className="mt-6 grid gap-2 border-t border-[#EFE6D6] pt-5">
              <input type="hidden" name="id" value={q.id} />
              <label className="grid gap-1 text-sm text-[#6B5D4B]">سبب الرفض (اختياري)<input name="note" className={inp} /></label>
              <button className={btnLine}>رفض الطلب</button>
            </form>
          )}
        </Card>
        <Card>
          <h2 className="mb-4 font-display text-xl">الأصناف والأسعار</h2>
          <PriceForm id={q.id} lines={q.sn_quote_items} note={q.admin_note} locked={locked} status={q.status} />
        </Card>
      </div>
    </>
  );
}
