"use client";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useCallback, useEffect, useState } from "react";
import { useLang } from "@/components/LangProvider";
import { ORDER_STATUS, QUOTE_STATUS, dateAr, money } from "@/lib/format";
import type { Lang } from "@/lib/i18n";

type Tr = { ar: string; en: string; ru: string; he: string };
const useL = () => { const { lang } = useLang(); return (v: Tr) => v[lang as Lang]; };
const QS: Record<string, Tr> = { submitted: { ar: QUOTE_STATUS.submitted, en: "Awaiting pricing", ru: "Ожидает цены", he: "ממתין לתמחור" }, priced: { ar: QUOTE_STATUS.priced, en: "Offer received", ru: "Предложение получено", he: "התקבלה הצעה" }, accepted: { ar: QUOTE_STATUS.accepted, en: "Approved — now an order", ru: "Подтверждено — заказ", he: "אושר — הפך להזמנה" }, rejected: { ar: QUOTE_STATUS.rejected, en: "Rejected", ru: "Отклонено", he: "נדחה" }, cancelled: { ar: QUOTE_STATUS.cancelled, en: "Cancelled", ru: "Отменено", he: "בוטל" } };
const OS: Record<string, Tr> = { new: { ar: ORDER_STATUS.new, en: "New", ru: "Новый", he: "חדש" }, confirmed: { ar: ORDER_STATUS.confirmed, en: "Confirmed", ru: "Подтверждён", he: "אושר" }, preparing: { ar: ORDER_STATUS.preparing, en: "Preparing", ru: "Собирается", he: "בהכנה" }, shipped: { ar: ORDER_STATUS.shipped, en: "Shipped", ru: "Отправлен", he: "נשלח" }, delivered: { ar: ORDER_STATUS.delivered, en: "Delivered", ru: "Доставлен", he: "נמסר" }, cancelled: { ar: ORDER_STATUS.cancelled, en: "Cancelled", ru: "Отменён", he: "בוטל" } };
import { createBrowserSupabase } from "@/lib/supabase/browser";

type QuoteItem = { id: string; name: string; qty: number; retail_price: number; wholesale_price: number | null };
type Quote = { id: string; number: number; status: string; shop_name: string; total: number | null; admin_note: string | null; valid_until: string | null; created_at: string; sn_quote_items: QuoteItem[] };
type Order = { id: string; number: number; status: string; total: number; source: string; created_at: string };

function AuthForm({ next }: { next: string }) {
  const router = useRouter();
  const L = useL();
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
      if (error) return setMsg({ t: L({ ar: "البريد أو كلمة المرور غير صحيحة", en: "Wrong email or password", ru: "Неверный email или пароль", he: "אימייל או סיסמה שגויים" }) });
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
      const code = (error as { code?: string } | null)?.code;
      if (code === "email_address_invalid") return setMsg({ t: L({ ar: "هذا البريد غير مقبول، استخدم بريداً حقيقياً تملكه", en: "This email is not accepted, use a real email you own", ru: "Этот email не принят, используйте настоящий адрес", he: "האימייל לא התקבל, השתמשו בכתובת אמיתית" }) });
      if (code === "over_email_send_rate_limit") return setMsg({ t: L({ ar: "تم تجاوز حد رسائل التأكيد، حاول بعد ساعة", en: "Too many confirmation emails, try again in an hour", ru: "Слишком много писем, попробуйте через час", he: "יותר מדי הודעות אימות, נסו שוב בעוד שעה" }) });
      if (code === "weak_password") return setMsg({ t: L({ ar: "كلمة المرور ضعيفة، اختر كلمة أطول وأقوى", en: "Password is too weak, choose a longer one", ru: "Слишком слабый пароль", he: "הסיסמה חלשה מדי" }) });
      if (error) return setMsg({ t: error.message.includes("registered") ? L({ ar: "هذا البريد مسجّل، سجّل دخولك", en: "This email is registered, please sign in", ru: "Email уже зарегистрирован, войдите", he: "האימייל רשום, נא להתחבר" }) : L({ ar: "تعذّر إنشاء الحساب، تأكد من البيانات (كلمة المرور 6 أحرف على الأقل)", en: "Could not create the account (password must be at least 6 characters)", ru: "Не удалось создать аккаунт (пароль от 6 символов)", he: "לא ניתן ליצור חשבון (סיסמה של 6 תווים לפחות)" }) });
      if (data.session) {
        router.replace(next);
        router.refresh();
      } else setMsg({ ok: true, t: L({ ar: "أرسلنا رابط تفعيل إلى بريدك. افتحه ثم ارجع لتسجيل الدخول.", en: "We sent an activation link to your email. Open it, then sign in.", ru: "Мы отправили ссылку активации на почту. Откройте её и войдите.", he: "שלחנו קישור הפעלה לאימייל. פתחו אותו ואז התחברו." }) });
    }
  };

  return (
    <div className="mx-auto max-w-md px-5 py-16">
      <p className="eyebrow mb-2.5 text-center">MY ACCOUNT</p>
      <h1 className="mb-8 text-center font-display text-4xl">{mode === "in" ? L({ ar: "تسجيل الدخول", en: "Sign in", ru: "Вход", he: "התחברות" }) : L({ ar: "حساب جديد", en: "New account", ru: "Новый аккаунт", he: "חשבון חדש" })}</h1>
      <div className="mb-6 grid grid-cols-2 rounded-full border border-line bg-coal-2 p-1.5">
        <button onClick={() => setMode("in")} className={`h-11 rounded-full font-bold ${mode === "in" ? "bg-gold text-ink" : "text-sand"}`}>{L({ ar: "دخول", en: "Sign in", ru: "Вход", he: "התחברות" })}</button>
        <button onClick={() => setMode("up")} className={`h-11 rounded-full font-bold ${mode === "up" ? "bg-gold text-ink" : "text-sand"}`}>{L({ ar: "إنشاء حساب", en: "Register", ru: "Регистрация", he: "הרשמה" })}</button>
      </div>
      <form onSubmit={submit} className="grid gap-4 rounded-[28px] border border-[var(--line-soft)] bg-coal p-7">
        {mode === "up" && <label className="text-sm text-sand">{L({ ar: "الاسم", en: "Name", ru: "Имя", he: "שם" })}<input name="name" autoComplete="name" className="field mt-1.5" /></label>}
        <label className="text-sm text-sand">Email<input name="email" type="email" required autoComplete="email" dir="ltr" className="field mt-1.5 text-start" /></label>
        <label className="text-sm text-sand">{L({ ar: "كلمة المرور", en: "Password", ru: "Пароль", he: "סיסמה" })}<input name="password" type="password" required minLength={6} autoComplete={mode === "in" ? "current-password" : "new-password"} dir="ltr" className="field mt-1.5 text-start" /></label>
        {msg && <p role="alert" className={`text-sm ${msg.ok ? "text-gold-2" : "text-[var(--err)]"}`}>{msg.t}</p>}
        <button disabled={busy} className="btn-gold h-13">{busy ? "…" : mode === "in" ? L({ ar: "دخول", en: "Sign in", ru: "Войти", he: "התחברות" }) : L({ ar: "إنشاء الحساب", en: "Create account", ru: "Создать аккаунт", he: "יצירת חשבון" })}</button>
      </form>
      <p className="mt-5 text-center text-sm text-mute">{L({ ar: "التجّار وأصحاب الصالونات: أنشئ حساباً لترسل طلبات عروض الأسعار وتتابعها.", en: "Traders and salon owners: create an account to send and follow quote requests.", ru: "Профессионалам: создайте аккаунт, чтобы отправлять и отслеживать запросы.", he: "בעלי עסקים וסלונים: צרו חשבון כדי לשלוח ולעקוב אחרי בקשות." })}</p>
    </div>
  );
}

function Dashboard({ email, isAdmin, justQuoted }: { email: string; isAdmin: boolean; justQuoted: string | null }) {
  const router = useRouter();
  const L = useL();
  const [quotes, setQuotes] = useState<Quote[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [busy, setBusy] = useState<string | null>(null);
  const [note, setNote] = useState(justQuoted ? `✓ #${justQuoted}` : "");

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
    setNote(error ? (error.message.includes("expired") ? L({ ar: "انتهت صلاحية العرض، اطلب عرضاً جديداً", en: "The offer expired, request a new one", ru: "Срок предложения истёк", he: "תוקף ההצעה פג, בקשו הצעה חדשה" }) : L({ ar: "تعذّر اعتماد العرض", en: "Could not approve the offer", ru: "Не удалось подтвердить", he: "לא ניתן לאשר את ההצעה" })) : `✓ #${(data as { order_number: number }).order_number}`);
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
    <div className="mx-auto max-w-[1400px] px-4 pb-24 pt-10 sm:px-6 lg:px-10">
      <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow mb-2.5">MY ACCOUNT</p>
          <h1 className="font-display text-4xl font-semibold sm:text-5xl">{L({ ar: "حسابي", en: "My account", ru: "Мой аккаунт", he: "החשבון שלי" })}</h1>
          <p className="mt-2 text-mute" dir="ltr">{email}</p>
        </div>
        <div className="flex gap-3">
          {isAdmin && <Link href="/admin" className="btn-gold">{L({ ar: "لوحة الإدارة", en: "Admin panel", ru: "Админ-панель", he: "לוח ניהול" })}</Link>}
          <button onClick={logout} className="btn-ghost">{L({ ar: "تسجيل الخروج", en: "Sign out", ru: "Выйти", he: "התנתקות" })}</button>
        </div>
      </div>
      {note && <p role="status" className="rise mb-8 rounded-2xl border border-gold/40 bg-gold/10 p-4 text-gold-2">{note}</p>}

      <section className="mb-14">
        <h2 className="mb-5 font-display text-3xl">{L({ ar: "عروض أسعار الجملة", en: "Wholesale quotes", ru: "Оптовые запросы", he: "הצעות סיטונאיות" })}</h2>
        {quotes.length === 0 ? (
          <p className="text-mute">{L({ ar: "لا توجد طلبات عروض أسعار بعد.", en: "No quote requests yet.", ru: "Запросов пока нет.", he: "אין בקשות עדיין." })} <Link href="/cart?mode=wholesale" className="text-gold">{L({ ar: "ابدأ واحداً", en: "Start one", ru: "Создать", he: "התחילו" })}</Link></p>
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
                    <span className={`rounded-full px-3.5 py-1.5 text-sm font-bold ${q.status === "priced" ? "bg-gold text-ink" : "border border-line-2 text-sand"}`}>{L(QS[q.status])}</span>
                  </div>
                  <div className="mt-4 overflow-x-auto">
                    <table className="w-full min-w-[480px] text-sm">
                      <thead><tr className="text-mute"><th className="py-2 text-start font-normal">{L({ ar: "المنتج", en: "Product", ru: "Товар", he: "מוצר" })}</th><th className="text-start font-normal">{L({ ar: "الكمية", en: "Qty", ru: "Кол-во", he: "כמות" })}</th><th className="text-start font-normal">{L({ ar: "سعر المتجر", en: "Store price", ru: "Розница", he: "מחיר חנות" })}</th><th className="text-start font-normal">{L({ ar: "سعر الجملة", en: "Wholesale", ru: "Опт", he: "סיטונאי" })}</th></tr></thead>
                      <tbody>
                        {q.sn_quote_items.map((i) => (
                          <tr key={i.id} className="border-t border-line">
                            <td className="py-2.5" dir="auto">{i.name}</td>
                            <td>{i.qty}</td>
                            <td className="text-mute">{money(i.retail_price)}</td>
                            <td className="font-serif text-lg text-gold">{i.wholesale_price != null ? money(i.wholesale_price) : "—"}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  {q.admin_note && <p className="mt-3 rounded-xl bg-ink p-3 text-sm text-sand">{L({ ar: "ملاحظة الإدارة", en: "Note", ru: "Комментарий", he: "הערה" })}: {q.admin_note}</p>}
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                    <div className="text-sm text-mute">
                      {q.total != null && <>{L({ ar: "الإجمالي بسعر الجملة", en: "Wholesale total", ru: "Итого опт", he: "סה״כ סיטונאי" })}: <b className="font-serif text-2xl text-gold">{money(q.total)}</b></>}
                      {q.status === "priced" && q.valid_until && <span className="ms-3">{expired ? L({ ar: "انتهت صلاحية العرض", en: "Offer expired", ru: "Срок истёк", he: "תוקף ההצעה פג" }) : `${L({ ar: "صالح حتى", en: "Valid until", ru: "Действует до", he: "בתוקף עד" })} ${dateAr(q.valid_until)}`}</span>}
                    </div>
                    <div className="flex gap-2">
                      {q.status === "priced" && !expired && <button disabled={busy === q.id} onClick={() => accept(q.id)} className="btn-gold h-11">{L({ ar: "اعتمد العرض وحوّله لطلب", en: "Approve and place order", ru: "Подтвердить и заказать", he: "אישור והזמנה" })}</button>}
                      {(q.status === "submitted" || q.status === "priced") && <button disabled={busy === q.id} onClick={() => cancel(q.id)} className="btn-ghost h-11">{L({ ar: "إلغاء", en: "Cancel", ru: "Отменить", he: "ביטול" })}</button>}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      <section>
        <h2 className="mb-5 font-display text-3xl">{L({ ar: "طلباتي", en: "My orders", ru: "Мои заказы", he: "ההזמנות שלי" })}</h2>
        {orders.length === 0 ? (
          <p className="text-mute">{L({ ar: "لا توجد طلبات بعد.", en: "No orders yet.", ru: "Заказов пока нет.", he: "אין הזמנות עדיין." })}</p>
        ) : (
          <div className="overflow-hidden rounded-[26px] border border-line">
            {orders.map((o) => (
              <div key={o.id} className="flex flex-wrap items-center justify-between gap-3 border-b border-line bg-coal p-5 last:border-0">
                <div><span className="font-serif text-xl text-gold">#{o.number}</span><span className="ms-3 text-sm text-mute">{dateAr(o.created_at)}{o.source === "quote" ? L({ ar: " · جملة", en: " · wholesale", ru: " · опт", he: " · סיטונאי" }) : ""}</span></div>
                <div className="flex items-center gap-4"><span className="rounded-full border border-line-2 px-3 py-1 text-sm text-sand">{L(OS[o.status])}</span><span className="font-serif text-xl">{money(o.total)}</span></div>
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
