import { Card, Chip, PageHead } from "@/components/admin/ui";
import { dateAr } from "@/lib/format";
import { createServerSupabase } from "@/lib/supabase/server";

export default async function CustomersAdmin() {
  const db = await createServerSupabase();
  const [{ data: profiles }, { data: quotes }] = await Promise.all([
    db.from("sn_profiles").select("*").order("created_at", { ascending: false }),
    db.from("sn_quotes").select("auth_user_id, status"),
  ]);
  const qc = new Map<string, { all: number; ok: number }>();
  (quotes ?? []).forEach((q) => {
    const c = qc.get(q.auth_user_id) ?? { all: 0, ok: 0 };
    c.all++;
    if (q.status === "accepted") c.ok++;
    qc.set(q.auth_user_id, c);
  });
  return (
    <>
      <PageHead eyebrow="CUSTOMERS" title="التجّار والعملاء" />
      <Card className="overflow-x-auto p-2">
        <table className="w-full min-w-[640px] text-sm">
          <thead><tr className="text-right text-[#6B5D4B]"><th className="p-3 font-medium">الاسم</th><th className="font-medium">المحل</th><th className="font-medium">الجوال</th><th className="font-medium">المدينة</th><th className="font-medium">عروض الأسعار</th><th className="font-medium">منذ</th></tr></thead>
          <tbody>
            {(profiles ?? []).map((p) => {
              const c = qc.get(p.auth_user_id);
              return (
                <tr key={p.auth_user_id} className="border-t border-[#EFE6D6]">
                  <td className="p-3">{p.full_name ?? "—"} {p.is_trader && <Chip tone="gold">تاجر</Chip>}</td>
                  <td>{p.shop_name ?? "—"}</td>
                  <td dir="ltr" className="text-right">{p.phone ?? "—"}</td>
                  <td>{p.city ?? "—"}</td>
                  <td>{c ? `${c.all} (معتمد ${c.ok})` : "0"}</td>
                  <td className="text-[#6B5D4B]">{dateAr(p.created_at)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {(profiles ?? []).length === 0 && <p className="p-6 text-center text-[#6B5D4B]">يظهر التجّار هنا بعد أول طلب عرض سعر.</p>}
      </Card>
    </>
  );
}
