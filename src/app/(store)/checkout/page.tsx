"use client";
import Link from "next/link";
import { useState } from "react";
import { useLang } from "@/components/LangProvider";
import { Monogram } from "@/components/Monogram";
import { cart, useCart } from "@/lib/cart";
import { CITIES, money } from "@/lib/format";
import { createBrowserSupabase } from "@/lib/supabase/browser";

export default function CheckoutPage() {
  const { items } = useCart();
  const { T } = useLang();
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
      setErr(error.message.includes("unavailable") ? T("unavailable") : error.message.includes("missing") ? T("needNamePhone") : T("sendFailed"));
      return;
    }
    cart.clear();
    setDone(data as { number: number; total: number });
  };

  if (done)
    return (
      <div className="mx-auto grid max-w-xl place-items-center px-5 py-24 text-center">
        <Monogram className="mx-auto w-28" />
        <h1 className="rise mt-8 font-display text-4xl">{T("thanks")}</h1>
        <p className="rise mt-4 text-lg text-sand" style={{ animationDelay: ".2s" }}>
          {T("orderNo")} <span className="font-serif text-2xl text-gold">#{done.number}</span> — {T("grandTotal")} {money(done.total)}
        </p>
        <p className="rise mt-2 text-mute" style={{ animationDelay: ".3s" }}>{T("willCall")}</p>
        <Link href="/shop" className="btn-gold mt-9">{T("continueShopping")}</Link>
      </div>
    );

  if (items.length === 0)
    return (
      <div className="mx-auto max-w-xl px-5 py-24 text-center">
        <h1 className="font-display text-3xl">{T("cartEmpty")}</h1>
        <Link href="/shop" className="btn-gold mt-7">{T("goShop")}</Link>
      </div>
    );

  return (
    <div className="mx-auto max-w-[1400px] px-4 pb-24 pt-10 sm:px-6 lg:px-10">
      <p className="eyebrow mb-2.5">CHECKOUT</p>
      <h1 className="mb-10 font-display text-4xl font-semibold sm:text-5xl">{T("checkoutTitle")}</h1>
      <div className="grid items-start gap-8 lg:grid-cols-[1.3fr_1fr]">
        <form onSubmit={submit} className="grid gap-4 rounded-[28px] border border-[var(--line-soft)] bg-coal p-7">
          <h2 className="font-display text-2xl">{T("deliveryDetails")}</h2>
          <label className="text-sm text-sand">{T("fullName")} *<input name="name" required autoComplete="name" className="field mt-1.5" /></label>
          <label className="text-sm text-sand">{T("phone")} *<input name="phone" required inputMode="tel" autoComplete="tel" dir="ltr" className="field mt-1.5 text-start" /></label>
          <label className="text-sm text-sand">{T("city")} *
            <select name="city" required defaultValue="" className="field mt-1.5">
              <option value="" disabled>{T("chooseCity")}</option>
              {CITIES.map((c) => <option key={c}>{c}</option>)}
            </select>
          </label>
          <label className="text-sm text-sand">{T("fullAddress")}<input name="address" autoComplete="street-address" className="field mt-1.5" /></label>
          <label className="text-sm text-sand">{T("notes")}<textarea name="notes" rows={3} className="field mt-1.5" /></label>
          <div className="rounded-2xl border border-gold/30 bg-gold/5 p-4 text-sm text-sand">{T("payment")} <b className="text-cream">{T("cod")}</b></div>
          {err && <p role="alert" className="text-sm text-[var(--err)]">{err}</p>}
          <button disabled={busy} className="btn-gold shine h-14 text-base">{busy ? T("sending") : T("confirmOrder")}</button>
        </form>
        <aside className="rounded-[28px] border border-[var(--line-soft)] bg-coal p-7">
          <h2 className="mb-4 font-display text-2xl">{T("yourOrder")}</h2>
          {items.map((i) => (
            <div key={i.productId} className="flex justify-between gap-3 border-b border-line py-3 text-sm">
              <span className="text-sand" dir="auto">{i.name} <span className="text-mute">× {i.qty}</span></span>
              <span>{money(i.price * i.qty)}</span>
            </div>
          ))}
          <div className="flex justify-between py-3 text-sm text-mute"><span>{T("delivery")}</span><span>{T("deliveryAdded")}</span></div>
          <div className="flex justify-between border-t border-line pt-4 text-lg"><span>{T("total")}</span><span className="font-serif text-3xl text-gold">{money(total)}</span></div>
        </aside>
      </div>
    </div>
  );
}
