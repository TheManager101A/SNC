import Link from "next/link";
import { Card, Chip, PageHead, orderTone, quoteTone } from "@/components/admin/ui";
import { ORDER_STATUS, QUOTE_STATUS, dateAr, money } from "@/lib/format";
import { createServerSupabase } from "@/lib/supabase/server";

export default async function AdminHome() {
  const db = await createServerSupabase();
  const monthStart = new Date();
  monthStart.setDate(1);
  monthStart.setHours(0, 0, 0, 0);
  const [newOrders, pending, month, low, orders, quotes, demo] = await Promise.all([
    db.from("sn_orders").select("id", { count: "exact", head: true }).eq("status", "new"),
    db.from("sn_quotes").select("id", { count: "exact", head: true }).eq("status", "submitted"),
    db.from("sn_orders").select("total").neq("status", "cancelled").gte("created_at", monthStart.toISOString()),
    db.from("sn_products").select("id", { count: "exact", head: true }).eq("active", true).lte("stock", 5),
    db.from("sn_orders").select("id, number, customer_name, total, status, created_at, source").order("created_at", { ascending: false }).limit(6),
    db.from("sn_quotes").select("id, number, shop_name, status, created_at").order("created_at", { ascending: false }).limit(6),
    db.from("sn_products").select("id", { count: "exact", head: true }).eq("is_demo", true),
  ]);
  const sales = (month.data ?? []).reduce((s, r) => s + Number(r.total), 0);
  const stats = [
    { t: "طلبات جديدة", v: String(newOrders.count ?? 0), href: "/admin/orders?status=new" },
    { t: "عروض بانتظار التسعير", v: String(pending.count ?? 0), href: "/admin/quotes" },
    { t: "مبيعات الشهر", v: money(sales), href: "/admin/orders" },
    { t: "منتجات مخزونها 5 أو أقل", v: String(low.count ?? 0), href: "/admin/products?low=1", dark: true },
  ];
  return (
    <>
      <PageHead eyebrow="DASHBOARD" title="لوحة الإدارة" action={{ href: "/admin/products/new", t: "+ إضافة منتج" }} />
      {(demo.count ?? 0) > 0 && (
        <p className="mb-6 rounded-2xl border border-gold/50 bg-gold/15 p-4 text-sm">
          في المتجر {demo.count} منتجات تجريبية لعرض التصميم. احذفها من <Link href="/admin/products" className="font-bold underline">صفحة المنتجات</Link> عند إضافة البضاعة الحقيقية.
        </p>
      )}
      <div className="mb-6 grid gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((s) => (
          <Link key={s.t} href={s.href} className={`rounded-[20px] p-5 transition-transform hover:-translate-y-0.5 ${s.dark ? "bg-ink text-cream" : "bg-white"}`}>
            <div className={`text-[13px] ${s.dark ? "text-sand" : "text-[#6B5D4B]"}`}>{s.t}</div>
            <div className={`mt-1 font-serif text-[38px] ${s.dark ? "text-gold" : ""}`}>{s.v}</div>
          </Link>
        ))}
      </div>
      <div className="grid gap-5 xl:grid-cols-2">
        <Card>
          <div className="mb-3 flex justify-between"><h2 className="font-display text-xl">آخر الطلبات</h2><Link href="/admin/orders" className="text-sm text-gold-3">الكل ←</Link></div>
          {(orders.data ?? []).length === 0 && <p className="text-sm text-[#6B5D4B]">لا توجد طلبات بعد.</p>}
          {(orders.data ?? []).map((o) => (
            <Link key={o.id} href={`/admin/orders/${o.id}`} className="flex items-center justify-between gap-3 border-t border-[#EFE6D6] py-3 first:border-0">
              <span><b className="font-serif text-lg">#{o.number}</b> <span className="text-sm">{o.customer_name}</span> <span className="text-xs text-[#6B5D4B]">{dateAr(o.created_at)}</span></span>
              <span className="flex items-center gap-3"><Chip tone={orderTone(o.status)}>{ORDER_STATUS[o.status]}</Chip><span className="font-serif text-lg">{money(o.total)}</span></span>
            </Link>
          ))}
        </Card>
        <Card>
          <div className="mb-3 flex justify-between"><h2 className="font-display text-xl">آخر طلبات عروض الأسعار</h2><Link href="/admin/quotes" className="text-sm text-gold-3">الكل ←</Link></div>
          {(quotes.data ?? []).length === 0 && <p className="text-sm text-[#6B5D4B]">لا توجد طلبات عروض أسعار بعد.</p>}
          {(quotes.data ?? []).map((q) => (
            <Link key={q.id} href={`/admin/quotes/${q.id}`} className="flex items-center justify-between gap-3 border-t border-[#EFE6D6] py-3 first:border-0">
              <span><b className="font-serif text-lg">#Q-{q.number}</b> <span className="text-sm">{q.shop_name}</span> <span className="text-xs text-[#6B5D4B]">{dateAr(q.created_at)}</span></span>
              <Chip tone={quoteTone(q.status)}>{QUOTE_STATUS[q.status]}</Chip>
            </Link>
          ))}
        </Card>
      </div>
    </>
  );
}
