import Link from "next/link";
import { Card, Chip, PageHead, quoteTone } from "@/components/admin/ui";
import { QUOTE_STATUS, dateAr, money } from "@/lib/format";
import { createServerSupabase } from "@/lib/supabase/server";

export default async function QuotesPage({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const { status } = await searchParams;
  const db = await createServerSupabase();
  let q = db.from("sn_quotes").select("id, number, shop_name, contact_name, phone, city, status, total, created_at, sn_quote_items(count)").order("created_at", { ascending: false }).limit(200);
  if (status) q = q.eq("status", status);
  const { data } = await q;
  const tabs = [["", "الكل"], ...Object.entries(QUOTE_STATUS)];
  return (
    <>
      <PageHead eyebrow="WHOLESALE QUOTES" title="طلبات عروض الأسعار" />
      <div className="mb-5 flex flex-wrap gap-2">
        {tabs.map(([k, t]) => (
          <Link key={k} href={k ? `/admin/quotes?status=${k}` : "/admin/quotes"} className={`rounded-full px-4 py-2 text-sm ${(status ?? "") === k ? "bg-ink text-cream" : "bg-white text-[#5A4B3A]"}`}>{t}</Link>
        ))}
      </div>
      <Card className="overflow-x-auto p-2">
        <table className="w-full min-w-[720px] text-sm">
          <thead><tr className="text-right text-[#6B5D4B]"><th className="p-3 font-medium">الرقم</th><th className="font-medium">الصالون / المحل</th><th className="font-medium">التواصل</th><th className="font-medium">الأصناف</th><th className="font-medium">الإجمالي</th><th className="font-medium">الحالة</th><th className="font-medium">التاريخ</th></tr></thead>
          <tbody>
            {(data ?? []).map((r) => (
              <tr key={r.id} className="border-t border-[#EFE6D6] hover:bg-[#FBF8F2]">
                <td className="p-3"><Link href={`/admin/quotes/${r.id}`} className="font-serif text-lg font-bold">#Q-{r.number}</Link></td>
                <td><Link href={`/admin/quotes/${r.id}`}>{r.shop_name}</Link></td>
                <td className="text-[#6B5D4B]">{r.contact_name} · <span dir="ltr">{r.phone}</span> · {r.city}</td>
                <td>{(r.sn_quote_items as unknown as { count: number }[])[0]?.count ?? 0}</td>
                <td className="font-serif">{r.total != null ? money(r.total) : "—"}</td>
                <td><Chip tone={quoteTone(r.status)}>{QUOTE_STATUS[r.status]}</Chip></td>
                <td className="text-[#6B5D4B]">{dateAr(r.created_at)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {(data ?? []).length === 0 && <p className="p-6 text-center text-[#6B5D4B]">لا توجد طلبات.</p>}
      </Card>
    </>
  );
}
