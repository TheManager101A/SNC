"use client";
import { useActionState, useState } from "react";
import { priceQuote } from "@/app/admin/actions";
import { money } from "@/lib/format";
import { btnGold, inp } from "./ui";

type Line = { id: string; name: string; qty: number; retail_price: number; wholesale_price: number | null };

/** Admin enters a wholesale unit price per line; totals update live; sends the quote back to the trader. */
export function PriceForm({ id, lines, note, locked }: { id: string; lines: Line[]; note: string | null; locked: boolean }) {
  const [state, action, pending] = useActionState(priceQuote, null);
  const [prices, setPrices] = useState<Record<string, string>>(Object.fromEntries(lines.map((l) => [l.id, l.wholesale_price != null ? String(l.wholesale_price) : ""])));
  const [pct, setPct] = useState("");
  const total = lines.reduce((s, l) => s + (Number(prices[l.id]) || 0) * l.qty, 0);
  const retail = lines.reduce((s, l) => s + Number(l.retail_price) * l.qty, 0);
  const applyPct = () => {
    const p = Number(pct);
    if (!Number.isFinite(p)) return;
    setPrices(Object.fromEntries(lines.map((l) => [l.id, (Math.round(Number(l.retail_price) * (1 - p / 100) * 100) / 100).toString()])));
  };
  return (
    <form action={action}>
      <input type="hidden" name="id" value={id} />
      {!locked && (
        <div className="mb-4 flex flex-wrap items-end gap-2 rounded-2xl bg-[#FBF8F2] p-3 text-sm">
          <label className="grid gap-1 text-[#6B5D4B]">تعبئة سريعة: خصم % من سعر المتجر<input value={pct} onChange={(e) => setPct(e.target.value)} inputMode="decimal" className={`${inp} w-28`} placeholder="مثلاً 25" /></label>
          <button type="button" onClick={applyPct} className="h-11 rounded-full border border-[#D9CDB8] px-4">طبّق على الكل</button>
        </div>
      )}
      <div className="overflow-x-auto">
        <table className="w-full min-w-[620px] text-[14.5px]">
          <thead><tr className="text-right text-[13px] text-[#6B5D4B]"><th className="p-2 font-medium">المنتج</th><th className="font-medium">الكمية</th><th className="font-medium">سعر المتجر</th><th className="font-medium">سعر الجملة للوحدة</th><th className="font-medium">المجموع</th></tr></thead>
          <tbody>
            {lines.map((l) => (
              <tr key={l.id} className="border-t border-[#EFE6D6]">
                <td className="p-2">{l.name}</td>
                <td>{l.qty}</td>
                <td className="text-[#6B5D4B]">{money(l.retail_price)}</td>
                <td>
                  <label className="sr-only" htmlFor={`p-${l.id}`}>سعر الجملة لـ {l.name}</label>
                  <input id={`p-${l.id}`} name={`price_${l.id}`} disabled={locked} inputMode="decimal" required value={prices[l.id]} onChange={(e) => setPrices({ ...prices, [l.id]: e.target.value })} placeholder="0.00" className={`${inp} w-28`} />
                </td>
                <td className="font-serif text-lg">{prices[l.id] ? money((Number(prices[l.id]) || 0) * l.qty) : "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="mt-5 flex flex-wrap items-end justify-between gap-4 border-t border-[#EFE6D6] pt-5">
        <div className="grid gap-3 sm:grid-cols-[1fr_auto]">
          <label className="grid gap-1 text-sm text-[#6B5D4B]">ملاحظة للتاجر<input name="note" defaultValue={note ?? ""} disabled={locked} className={`${inp} min-w-64`} /></label>
          <label className="grid gap-1 text-sm text-[#6B5D4B]">صلاحية العرض
            <select name="days" disabled={locked} defaultValue="7" className={inp}><option value="3">3 أيام</option><option value="7">7 أيام</option><option value="14">14 يوم</option></select>
          </label>
        </div>
        <div className="text-left">
          <div className="text-sm text-[#6B5D4B]">بسعر المتجر: {money(retail)}</div>
          <div className="font-serif text-3xl">{money(total)}</div>
          {retail > 0 && total > 0 && <div className="text-xs text-gold-3">خصم {Math.round((1 - total / retail) * 100)}%</div>}
        </div>
      </div>
      {state?.error && <p role="alert" className="mt-3 text-sm text-[#9B2C2C]">{state.error}</p>}
      {state?.ok && <p role="status" className="mt-3 text-sm text-[#2F6B3A]">تم إرسال العرض للتاجر ✓</p>}
      {!locked && <button disabled={pending} className={`${btnGold} mt-5 h-12 px-8`}>{pending ? "جارٍ الإرسال…" : "أرسل العرض للتاجر"}</button>}
    </form>
  );
}
