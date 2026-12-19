"use client";
import Link from "next/link";
import { useState } from "react";
import { Monogram } from "@/components/Monogram";
import { cart, useCart } from "@/lib/cart";
import { CITIES, money } from "@/lib/format";
import { createBrowserSupabase } from "@/lib/supabase/browser";

export default function CheckoutPage() {
  const { items } = useCart();
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [done, setDone] = useState<{ number: number; total: number } | null>(null);
  const total = items.reduce((s, i) => s + i.price * i.qty, 0);

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErr("");
    const f = new FormData(e.currentTarget);
    setBusy(true);
    const { data, error } = await createBrowserSupabase().rpc("sn_place_order", {
      p: {
        name: f.get("name"),
        phone: f.get("phone"),
        city: f.get("city"),
        address: f.get("address"),
        notes: f.get("notes"),
        items: items.map((i) => ({ product_id: i.productId, qty: i.qty })),
      },
    });
    setBusy(false);
    if (error) {
      setErr(error.message.includes("unavailable") ? "أحد المنتجات لم يعد متوفراً، راجع السلة" : error.message.includes("missing") ? "عبّئ الاسم والجوال والمدينة" : "ما قدرنا نرسل الطلب، جرّب مرة ثانية");
      return;
    }
    cart.clear();
    setDone(data as { number: number; total: number });
  };

  if (done)
    return (
      <div className="mx-auto grid max-w-xl place-items-center px-5 py-24 text-center">
        <Monogram className="w-28" />
        <h1 className="rise mt-8 font-display text-4xl">شكراً لك! وصلنا طلبك</h1>
        <p className="rise mt-4 text-lg text-sand" style={{ animationDelay: ".2s" }}>
          رقم الطلب <span className="font-serif text-2xl text-gold">#{done.number}</span> — الإجمالي {money(done.total)}
        </p>
        <p className="rise mt-2 text-mute" style={{ animationDelay: ".3s" }}>سنتواصل معك هاتفياً لتأكيد الطلب وموعد التوصيل.</p>
        <Link href="/shop" className="btn-gold mt-9">متابعة التسوّق</Link>
      </div>
    );

  if (items.length === 0)
    return (
      <div className="mx-auto max-w-xl px-5 py-24 text-center">
        <h1 className="font-display text-3xl">السلة فارغة</h1>
        <Link href="/shop" className="btn-gold mt-7">اذهب للمتجر</Link>
      </div>
    );

  return (
    <div className="mx-auto max-w-[1100px] px-5 pb-24 pt-10 md:px-10">
      <p className="eyebrow mb-2.5">CHECKOUT</p>
      <h1 className="mb-10 font-display text-5xl font-semibold">إتمام الشراء</h1>
      <div className="grid items-start gap-8 lg:grid-cols-[1.3fr_1fr]">
        <form onSubmit={submit} className="grid gap-4 rounded-[28px] border border-[#241F1B] bg-coal p-7">
          <h2 className="font-display text-2xl">بيانات التوصيل</h2>
          <label className="text-sm text-sand">الاسم الكامل *<input name="name" required autoComplete="name" className="field mt-1.5" /></label>
          <label className="text-sm text-sand">رقم الجوال *<input name="phone" required inputMode="tel" autoComplete="tel" dir="ltr" className="field mt-1.5 text-right" /></label>
          <label className="text-sm text-sand">المدينة *
            <select name="city" required defaultValue="" className="field mt-1.5">
              <option value="" disabled>اختر المدينة</option>
              {CITIES.map((c) => <option key={c}>{c}</option>)}
            </select>
          </label>
          <label className="text-sm text-sand">العنوان بالتفصيل<input name="address" autoComplete="street-address" className="field mt-1.5" /></label>
          <label className="text-sm text-sand">ملاحظات<textarea name="notes" rows={3} className="field mt-1.5" /></label>
          <div className="rounded-2xl border border-gold/30 bg-gold/5 p-4 text-sm text-sand">طريقة الدفع: <b className="text-cream">الدفع عند الاستلام</b></div>
          {err && <p role="alert" className="text-sm text-[#E8A0A0]">{err}</p>}
          <button disabled={busy} className="btn-gold shine h-14 text-base">{busy ? "جارٍ الإرسال…" : "تأكيد الطلب"}</button>
        </form>
        <aside className="rounded-[28px] border border-[#241F1B] bg-coal p-7">
          <h2 className="mb-4 font-display text-2xl">طلبك</h2>
          {items.map((i) => (
            <div key={i.productId} className="flex justify-between gap-3 border-b border-line py-3 text-sm">
              <span className="text-sand">{i.name} <span className="text-mute">× {i.qty}</span></span>
              <span>{money(i.price * i.qty)}</span>
            </div>
          ))}
          <div className="flex justify-between py-3 text-sm text-mute"><span>التوصيل</span><span>يُضاف حسب المدينة</span></div>
          <div className="flex justify-between border-t border-line pt-4 text-lg"><span>المجموع</span><span className="font-serif text-3xl text-gold">{money(total)}</span></div>
        </aside>
      </div>
    </div>
  );
}
