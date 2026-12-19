"use client";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { ProductVisual } from "@/components/ProductVisual";
import { cart, useCart } from "@/lib/cart";
import { CITIES, money } from "@/lib/format";
import { createBrowserSupabase } from "@/lib/supabase/browser";

function CartInner() {
  const sp = useSearchParams();
  const router = useRouter();
  const { items } = useCart();
  const [mode, setMode] = useState<"retail" | "wholesale">(sp.get("mode") === "wholesale" ? "wholesale" : "retail");
  const [email, setEmail] = useState<string | null | undefined>(undefined);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const total = items.reduce((s, i) => s + i.price * i.qty, 0);

  useEffect(() => {
    const db = createBrowserSupabase();
    db.auth.getUser().then(({ data }) => setEmail(data.user?.email ?? null));
  }, []);

  const submitQuote = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErr("");
    const f = new FormData(e.currentTarget);
    setBusy(true);
    const db = createBrowserSupabase();
    const { data, error } = await db.rpc("sn_submit_quote", {
      p: {
        shop_name: f.get("shop_name"),
        contact_name: f.get("contact_name"),
        phone: f.get("phone"),
        city: f.get("city"),
        address: f.get("address"),
        notes: f.get("notes"),
        items: items.map((i) => ({ product_id: i.productId, qty: i.qty })),
      },
    });
    setBusy(false);
    if (error) return setErr(error.message.includes("missing") ? "عبّئ كل الحقول المطلوبة" : "ما قدرنا نرسل الطلب، جرّب مرة ثانية");
    cart.clear();
    router.push(`/account?quote=${(data as { number: number }).number}`);
  };

  const tab = (k: "retail" | "wholesale", t: string) => (
    <button role="tab" aria-selected={mode === k} onClick={() => setMode(k)} className={`h-12 rounded-full px-6 text-[15px] font-bold transition-colors ${mode === k ? "bg-gold text-ink" : "text-sand hover:text-cream"}`}>
      {t}
    </button>
  );

  return (
    <div className="mx-auto max-w-[1360px] px-5 pb-24 pt-10 md:px-10">
      <p className="eyebrow rise mb-2.5">YOUR CART</p>
      <h1 className="rise mb-7 font-display text-5xl font-semibold">سلّتك</h1>
      <div role="tablist" aria-label="طريقة الشراء" className="mb-8 inline-flex flex-wrap rounded-full border border-line bg-coal-2 p-1.5">
        {tab("retail", "شراء عادي")}
        {tab("wholesale", "أنا تاجر — اطلب سعر جملة")}
      </div>

      {items.length === 0 ? (
        <div className="grid place-items-center rounded-[30px] border border-dashed border-line-2 px-6 py-24 text-center">
          <p className="font-display text-2xl">السلة فارغة</p>
          <p className="mt-3 max-w-md text-mute">{mode === "wholesale" ? "عبّئ السلة بالمنتجات والكميات التي تحتاجها، ثم ارجع هنا لإرسالها كطلب عرض سعر جملة." : "ابدأ التسوّق وأضف منتجاتك."}</p>
          <Link href="/shop" className="btn-gold mt-7">اذهب للمتجر</Link>
        </div>
      ) : (
        <div className="grid items-start gap-7 lg:grid-cols-[1.6fr_1fr]">
          <div className="rounded-[28px] border border-[#241F1B] bg-coal px-5 py-2 md:px-7">
            {items.map((it, k) => (
              <div key={it.productId} className="rise grid grid-cols-[72px_1fr] items-center gap-4 border-b border-[#241F1B] py-5 sm:grid-cols-[84px_1fr_auto_auto]" style={{ animationDelay: `${k * 60}ms` }}>
                <div className="relative grid h-[72px] w-[72px] place-items-center overflow-hidden rounded-[20px] bg-[radial-gradient(circle_at_50%_60%,#3A2E25,#17130F_75%)] sm:h-[84px] sm:w-[84px]">
                  <ProductVisual name={it.name} image={it.image} seed={it.productId} scale={0.4} />
                </div>
                <div className="min-w-0">
                  <div className="font-serif text-xs tracking-[.2em] text-mute">{it.brand}{it.size ? ` · ${it.size}` : ""}</div>
                  <Link href={`/p/${it.slug}`} className="mt-1 block text-[17px] hover:text-gold-2">{it.name}</Link>
                  <button onClick={() => cart.remove(it.productId)} className="mt-1 text-xs text-mute hover:text-gold">حذف</button>
                </div>
                <div className="col-span-2 flex items-center justify-between gap-4 sm:col-span-1 sm:contents">
                  <div className="flex items-center gap-1 rounded-full border border-line-2 p-1">
                    <button aria-label="إنقاص" onClick={() => cart.setQty(it.productId, it.qty - 1)} className="h-9 w-9 rounded-full text-lg hover:bg-line">−</button>
                    <label className="sr-only" htmlFor={`q-${it.productId}`}>الكمية</label>
                    <input id={`q-${it.productId}`} inputMode="numeric" value={it.qty} onChange={(e) => cart.setQty(it.productId, Number(e.target.value.replace(/\D/g, "")) || 1)} className="w-12 bg-transparent text-center font-serif text-xl outline-none" />
                    <button aria-label="زيادة" onClick={() => cart.setQty(it.productId, it.qty + 1)} className="h-9 w-9 rounded-full bg-line text-lg hover:bg-line-2">+</button>
                  </div>
                  <div className="min-w-[110px] text-left">
                    {mode === "retail" ? (
                      <span className="font-serif text-2xl text-gold">{money(it.price * it.qty)}</span>
                    ) : (
                      <span className="rounded-full border border-dashed border-mute px-3 py-1.5 text-xs text-mute">بانتظار التسعير</span>
                    )}
                  </div>
                </div>
              </div>
            ))}
            <p className="py-4 text-sm text-mute">{mode === "wholesale" ? "أسعار الجملة تظهر في حسابك بعد أن تسعّر الإدارة سلّتك." : "الأسعار بالشيكل."}</p>
          </div>

          <aside className="flex flex-col gap-5">
            {mode === "retail" ? (
              <div className="rounded-[28px] border border-[#241F1B] bg-coal p-7">
                <h2 className="mb-5 font-display text-2xl">ملخّص الطلب</h2>
                <div className="flex justify-between py-2 text-sand"><span>المجموع الفرعي</span><span>{money(total)}</span></div>
                <div className="flex justify-between py-2 text-sand"><span>التوصيل</span><span>يُحسب حسب المدينة</span></div>
                <div className="mt-2 flex justify-between border-t border-line pt-4 text-xl"><span>الإجمالي</span><span className="font-serif text-3xl text-gold">{money(total)}</span></div>
                <Link href="/checkout" className="btn-gold shine mt-6 h-14 w-full text-base">إتمام الشراء</Link>
                <p className="mt-3.5 text-center text-[13px] text-mute">الدفع عند الاستلام · توصيل لكل المدن</p>
              </div>
            ) : email === undefined ? (
              <div className="h-64 animate-pulse rounded-[28px] bg-coal" />
            ) : email === null ? (
              <div className="rounded-[28px] bg-[linear-gradient(150deg,#C9A96E,#E6CFA0_60%,#B08F57)] p-7 text-ink">
                <p className="mb-2 font-serif text-sm tracking-[.3em]">WHOLESALE QUOTE</p>
                <h2 className="font-display text-2xl">سجّل دخولك كتاجر</h2>
                <p className="mt-2 leading-7 text-[#3A2E25]">لإرسال السلة كطلب عرض سعر ومتابعة الرد، ادخل لحسابك أو أنشئ حساباً جديداً. سلّتك تبقى محفوظة.</p>
                <Link href="/account?next=/cart?mode=wholesale" className="mt-6 flex h-14 items-center justify-center rounded-full bg-ink font-bold text-cream">دخول / إنشاء حساب</Link>
              </div>
            ) : (
              <form onSubmit={submitQuote} className="rounded-[28px] border border-[#241F1B] bg-coal p-7">
                <p className="eyebrow mb-1 text-xs">WHOLESALE QUOTE</p>
                <h2 className="mb-5 font-display text-2xl">بيانات طلب عرض السعر</h2>
                <div className="grid gap-3">
                  <label className="text-sm text-sand">اسم الصالون / المحل *<input name="shop_name" required className="field mt-1.5" /></label>
                  <label className="text-sm text-sand">اسم المسؤول *<input name="contact_name" required className="field mt-1.5" /></label>
                  <label className="text-sm text-sand">رقم الجوال *<input name="phone" required inputMode="tel" dir="ltr" className="field mt-1.5 text-right" /></label>
                  <label className="text-sm text-sand">المدينة *
                    <select name="city" required className="field mt-1.5" defaultValue="">
                      <option value="" disabled>اختر المدينة</option>
                      {CITIES.map((c) => <option key={c}>{c}</option>)}
                    </select>
                  </label>
                  <label className="text-sm text-sand">العنوان<input name="address" className="field mt-1.5" /></label>
                  <label className="text-sm text-sand">ملاحظة للإدارة<textarea name="notes" rows={3} className="field mt-1.5" /></label>
                </div>
                {err && <p role="alert" className="mt-3 text-sm text-[#E8A0A0]">{err}</p>}
                <button disabled={busy} className="btn-gold shine mt-5 h-14 w-full text-base">{busy ? "جارٍ الإرسال…" : "أرسل طلب عرض السعر"}</button>
                <ol className="mt-6 grid gap-3 text-sm text-mute">
                  <li>١. تصل السلة للإدارة فوراً مع الكميات.</li>
                  <li>٢. تحدد الإدارة سعر الجملة لكل صنف.</li>
                  <li>٣. يظهر العرض في «حسابي» فتعتمده ويتحوّل لطلب.</li>
                </ol>
              </form>
            )}
          </aside>
        </div>
      )}
    </div>
  );
}

export default function CartPage() {
  return (
    <Suspense>
      <CartInner />
    </Suspense>
  );
}
