"use client";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useCallback, useEffect, useState } from "react";
import { ORDER_STATUS, QUOTE_STATUS, dateAr, money } from "@/lib/format";
import { createBrowserSupabase } from "@/lib/supabase/browser";

type QuoteItem = { id: string; name: string; qty: number; retail_price: number; wholesale_price: number | null };
type Quote = { id: string; number: number; status: string; shop_name: string; total: number | null; admin_note: string | null; valid_until: string | null; created_at: string; sn_quote_items: QuoteItem[] };
type Order = { id: string; number: number; status: string; total: number; source: string; created_at: string };

function AuthForm({ next }: { next: string }) {
  const router = useRouter();
  const [mode, setMode] = useState<"in" | "up">("in");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok?: boolean; t: string } | null>(null);

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const email = String(f.get("email")).trim();
    const password = String(f.get("password"));
    setBusy(true);
    setMsg(null);
    const db = createBrowserSupabase();
    if (mode === "in") {
      const { error } = await db.auth.signInWithPassword({ email, password });
      setBusy(false);
      if (error) return setMsg({ t: "البريد أو كلمة المرور غير صحيحة" });
      const { data: admin } = await db.rpc("sn_is_admin");
      router.replace(admin && next === "/account" ? "/admin" : next);
      router.refresh();
    } else {
      const { data, error } = await db.auth.signUp({
        email,
        password,
        options: { emailRedirectTo: `${location.origin}/auth/callback?next=${encodeURIComponent(next)}`, data: { full_name: f.get("name"), site: "star-nation" } },
      });
      setBusy(false);
      if (error) return setMsg({ t: error.message.includes("registered") ? "هذا البريد مسجّل، سجّل دخولك" : "تعذّر إنشاء الحساب، تأكد من البيانات (كلمة المرور 6 أحرف على الأقل)" });
      if (data.session) {
        router.replace(next);
        router.refresh();
      } else setMsg({ ok: true, t: "أرسلنا رابط تفعيل إلى بريدك. افتحه ثم ارجع لتسجيل الدخول." });
    }
  };

  return (
    <div className="mx-auto max-w-md px-5 py-16">
      <p className="eyebrow mb-2.5 text-center">MY ACCOUNT</p>
      <h1 className="mb-8 text-center font-display text-4xl">{mode === "in" ? "تسجيل الدخول" : "حساب جديد"}</h1>
      <div className="mb-6 grid grid-cols-2 rounded-full border border-line bg-coal-2 p-1.5">
        <button onClick={() => setMode("in")} className={`h-11 rounded-full font-bold ${mode === "in" ? "bg-gold text-ink" : "text-sand"}`}>دخول</button>
        <button onClick={() => setMode("up")} className={`h-11 rounded-full font-bold ${mode === "up" ? "bg-gold text-ink" : "text-sand"}`}>إنشاء حساب</button>
      </div>
      <form onSubmit={submit} className="grid gap-4 rounded-[28px] border border-[#241F1B] bg-coal p-7">
        {mode === "up" && <label className="text-sm text-sand">الاسم<input name="name" autoComplete="name" className="field mt-1.5" /></label>}
        <label className="text-sm text-sand">البريد الإلكتروني<input name="email" type="email" required autoComplete="email" dir="ltr" className="field mt-1.5 text-right" /></label>
        <label className="text-sm text-sand">كلمة المرور<input name="password" type="password" required minLength={6} autoComplete={mode === "in" ? "current-password" : "new-password"} dir="ltr" className="field mt-1.5 text-right" /></label>
        {msg && <p role="alert" className={`text-sm ${msg.ok ? "text-gold-2" : "text-[#E8A0A0]"}`}>{msg.t}</p>}
        <button disabled={busy} className="btn-gold h-13">{busy ? "لحظة…" : mode === "in" ? "دخول" : "إنشاء الحساب"}</button>
      </form>
      <p className="mt-5 text-center text-sm text-mute">التجّار وأصحاب الصالونات: أنشئ حساباً لترسل طلبات عروض الأسعار وتتابعها.</p>
    </div>
  );
}

function Dashboard({ email, isAdmin, justQuoted }: { email: string; isAdmin: boolean; justQuoted: string | null }) {
  const router = useRouter();
  const [quotes, setQuotes] = useState<Quote[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [busy, setBusy] = useState<string | null>(null);
  const [note, setNote] = useState(justQuoted ? `وصل طلب عرض السعر رقم #${justQuoted} للإدارة. سنرسل لك الأسعار هنا.` : "");

  const load = useCallback(async () => {
    const db = createBrowserSupabase();
    const [q, o] = await Promise.all([
      db.from("sn_quotes").select("id, number, status, shop_name, total, admin_note, valid_until, created_at, sn_quote_items(id, name, qty, retail_price, wholesale_price)").order("created_at", { ascending: false }),
      db.from("sn_orders").select("id, number, status, total, source, created_at").order("created_at", { ascending: false }),
    ]);
    setQuotes((q.data ?? []) as Quote[]);
    setOrders((o.data ?? []) as Order[]);
  }, []);
  useEffect(() => {
    load();
  }, [load]);

  const accept = async (id: string) => {
    setBusy(id);
    const { data, error } = await createBrowserSupabase().rpc("sn_accept_quote", { p_quote: id });
    setBusy(null);
    setNote(error ? (error.message.includes("expired") ? "انتهت صلاحية العرض، اطلب عرضاً جديداً" : "تعذّر اعتماد العرض") : `تم! تحوّل العرض إلى الطلب رقم #${(data as { order_number: number }).order_number}`);
    load();
  };
  const cancel = async (id: string) => {
    setBusy(id);
    await createBrowserSupabase().rpc("sn_cancel_quote", { p_quote: id });
    setBusy(null);
    load();
  };
  const logout = async () => {
    await createBrowserSupabase().auth.signOut();
    router.refresh();
    location.href = "/account";
  };

  return (
    <div className="mx-auto max-w-[1100px] px-5 pb-24 pt-10 md:px-10">
      <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow mb-2.5">MY ACCOUNT</p>
          <h1 className="font-display text-5xl font-semibold">حسابي</h1>
          <p className="mt-2 text-mute" dir="ltr">{email}</p>
        </div>
        <div className="flex gap-3">
          {isAdmin && <Link href="/admin" className="btn-gold">لوحة الإدارة</Link>}
          <button onClick={logout} className="btn-ghost">تسجيل الخروج</button>
        </div>
      </div>
      {note && <p role="status" className="rise mb-8 rounded-2xl border border-gold/40 bg-gold/10 p-4 text-gold-2">{note}</p>}

      <section className="mb-14">
        <h2 className="mb-5 font-display text-3xl">عروض أسعار الجملة</h2>
        {quotes.length === 0 ? (
          <p className="text-mute">لا توجد طلبات عروض أسعار بعد. <Link href="/cart?mode=wholesale" className="text-gold">ابدأ واحداً</Link></p>
        ) : (
          <div className="grid gap-5">
            {quotes.map((q) => {
              const expired = q.valid_until && new Date(q.valid_until) < new Date();
              return (
                <article key={q.id} className="rounded-[26px] border border-line bg-coal p-6">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <span className="font-serif text-2xl text-gold">#{q.number}</span>
                      <span className="ms-3 text-sm text-mute">{q.shop_name} · {dateAr(q.created_at)}</span>
                    </div>
                    <span className={`rounded-full px-3.5 py-1.5 text-sm font-bold ${q.status === "priced" ? "bg-gold text-ink" : "border border-line-2 text-sand"}`}>{QUOTE_STATUS[q.status]}</span>
                  </div>
                  <div className="mt-4 overflow-x-auto">
                    <table className="w-full min-w-[480px] text-sm">
                      <thead><tr className="text-right text-mute"><th className="py-2 font-normal">المنتج</th><th className="font-normal">الكمية</th><th className="font-normal">سعر المتجر</th><th className="font-normal">سعر الجملة</th></tr></thead>
                      <tbody>
                        {q.sn_quote_items.map((i) => (
                          <tr key={i.id} className="border-t border-line">
                            <td className="py-2.5">{i.name}</td>
                            <td>{i.qty}</td>
                            <td className="text-mute">{money(i.retail_price)}</td>
                            <td className="font-serif text-lg text-gold">{i.wholesale_price != null ? money(i.wholesale_price) : "—"}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  {q.admin_note && <p className="mt-3 rounded-xl bg-ink p-3 text-sm text-sand">ملاحظة الإدارة: {q.admin_note}</p>}
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                    <div className="text-sm text-mute">
                      {q.total != null && <>الإجمالي بسعر الجملة: <b className="font-serif text-2xl text-gold">{money(q.total)}</b></>}
                      {q.status === "priced" && q.valid_until && <span className="ms-3">{expired ? "انتهت صلاحية العرض" : `صالح حتى ${dateAr(q.valid_until)}`}</span>}
                    </div>
                    <div className="flex gap-2">
                      {q.status === "priced" && !expired && <button disabled={busy === q.id} onClick={() => accept(q.id)} className="btn-gold h-11">اعتمد العرض وحوّله لطلب</button>}
                      {(q.status === "submitted" || q.status === "priced") && <button disabled={busy === q.id} onClick={() => cancel(q.id)} className="btn-ghost h-11">إلغاء</button>}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      <section>
        <h2 className="mb-5 font-display text-3xl">طلباتي</h2>
        {orders.length === 0 ? (
          <p className="text-mute">لا توجد طلبات بعد.</p>
        ) : (
          <div className="overflow-hidden rounded-[26px] border border-line">
            {orders.map((o) => (
              <div key={o.id} className="flex flex-wrap items-center justify-between gap-3 border-b border-line bg-coal p-5 last:border-0">
                <div><span className="font-serif text-xl text-gold">#{o.number}</span><span className="ms-3 text-sm text-mute">{dateAr(o.created_at)}{o.source === "quote" ? " · جملة" : ""}</span></div>
                <div className="flex items-center gap-4"><span className="rounded-full border border-line-2 px-3 py-1 text-sm text-sand">{ORDER_STATUS[o.status]}</span><span className="font-serif text-xl">{money(o.total)}</span></div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

function AccountInner() {
  const sp = useSearchParams();
  const [state, setState] = useState<{ email: string; isAdmin: boolean } | null | undefined>(undefined);
  useEffect(() => {
    const db = createBrowserSupabase();
    db.auth.getUser().then(async ({ data }) => {
      if (!data.user) return setState(null);
      const { data: admin } = await db.rpc("sn_is_admin");
      setState({ email: data.user.email ?? "", isAdmin: !!admin });
    });
  }, []);
  if (state === undefined) return <div className="mx-auto my-24 h-64 max-w-md animate-pulse rounded-[28px] bg-coal" />;
  const next = sp.get("next") || "/account";
  return state ? <Dashboard email={state.email} isAdmin={state.isAdmin} justQuoted={sp.get("quote")} /> : <AuthForm next={next.startsWith("/") ? next : "/account"} />;
}

export default function AccountPage() {
  return (
    <Suspense>
      <AccountInner />
    </Suspense>
  );
}
