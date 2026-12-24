import { Sidebar } from "@/components/admin/Sidebar";
import { requireAdmin } from "@/lib/auth";
import { createServerSupabase } from "@/lib/supabase/server";

export const metadata = { title: "لوحة الإدارة", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await requireAdmin();
  const db = await createServerSupabase();
  const [q, o] = await Promise.all([
    db.from("sn_quotes").select("id", { count: "exact", head: true }).eq("status", "submitted"),
    db.from("sn_orders").select("id", { count: "exact", head: true }).eq("status", "new"),
  ]);
  return (
    <div data-theme="dark" className="light min-h-screen bg-[#EFE7DA] text-[#1F1A16] lg:flex">
      <Sidebar badges={{ quotes: q.count ?? 0, orders: o.count ?? 0 }} email={user.email} />
      <main className="min-w-0 flex-1 px-5 py-7 md:px-9">{children}</main>
    </div>
  );
}
