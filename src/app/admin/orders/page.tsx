import Link from "next/link";
import { Card, Chip, PageHead, orderTone } from "@/components/admin/ui";
import { ORDER_STATUS, dateAr, money } from "@/lib/format";
import { createServerSupabase } from "@/lib/supabase/server";

export default async function OrdersPage({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const { status } = await searchParams;
  const db = await createServerSupabase();
  let q = db.from("sn_orders").select("id, number, customer_name, phone, city, total, status, source, created_at").order("created_at", { ascending: false }).limit(300);
  if (status) q = q.eq("status", status);
  const { data } = await q;
  return (
    <>
      <PageHead eyebrow="ORDERS" title="الطلبات" />
      <div className="mb-5 flex flex-wrap gap-2">
        {[["", "الكل"], ...Object.entries(ORDER_STATUS)].map(([k, t]) => (
          <Link key={k} href={k ? `/admin/orders?status=${k}` : "/admin/orders"} className={`rounded-full px-4 py-2 text-sm ${(status ?? "") === k ? "bg-ink text-cream" : "bg-white text-[#5A4B3A]"}`}>{t}</Link>
        ))}
      </div>
      <Card className="overflow-x-auto p-2">
        <table className="w-full min-w-[720px] text-sm">
          <thead><tr className="text-right text-[#6B5D4B]"><th className="p-3 font-medium">الرقم</th><th className="font-medium">العميل</th><th className="font-medium">الجوال</th><th className="font-medium">المدينة</th><th className="font-medium">النوع</th><th className="font-medium">الإجمالي</th><th className="font-medium">الحالة</th><th className="font-medium">التاريخ</th></tr></thead>
          <tbody>
            {(data ?? []).map((o) => (
              <tr key={o.id} className="border-t border-[#EFE6D6] hover:bg-[#FBF8F2]">
                <td className="p-3"><Link href={`/admin/orders/${o.id}`} className="font-serif text-lg font-bold">#{o.number}</Link></td>
                <td><Link href={`/admin/orders/${o.id}`}>{o.customer_name}</Link></td>
                <td dir="ltr" className="text-right">{o.phone}</td>
                <td>{o.city}</td>
                <td>{o.source === "quote" ? <Chip tone="dark">جملة</Chip> : <Chip>متجر</Chip>}</td>
                <td className="font-serif">{money(o.total)}</td>
                <td><Chip tone={orderTone(o.status)}>{ORDER_STATUS[o.status]}</Chip></td>
                <td className="text-[#6B5D4B]">{dateAr(o.created_at)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {(data ?? []).length === 0 && <p className="p-6 text-center text-[#6B5D4B]">لا توجد طلبات.</p>}
      </Card>
    </>
  );
}
