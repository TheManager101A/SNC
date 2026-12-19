"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { cart, useCart } from "@/lib/cart";
import { money } from "@/lib/format";
import { useLang } from "./LangProvider";
import { ProductVisual } from "./ProductVisual";

export function CartDrawer() {
  const { items, open } = useCart();
  const path = usePathname();
  const { T } = useLang();
  const total = items.reduce((s, i) => s + i.price * i.qty, 0);

  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => e.key === "Escape" && cart.setOpen(false);
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [open]);
  useEffect(() => cart.setOpen(false), [path]);

  if (path.startsWith("/admin")) return null;
  return (
    <div className={`fixed inset-0 z-[70] ${open ? "" : "pointer-events-none"}`} aria-hidden={!open}>
      <div onClick={() => cart.setOpen(false)} className={`absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity duration-500 ${open ? "opacity-100" : "opacity-0"}`} />
      <aside
        role="dialog"
        aria-label={T("cart")}
        className={`absolute inset-y-0 end-0 flex w-full max-w-md flex-col border-s border-line bg-coal transition-transform duration-500 ease-[cubic-bezier(.2,.7,.2,1)] ${open ? "translate-x-0" : "ltr:translate-x-full rtl:-translate-x-full"}`}
      >
        <div className="flex items-center justify-between border-b border-line p-6">
          <div>
            <p className="eyebrow text-xs">YOUR CART</p>
            <h2 className="font-display text-2xl">{T("yourCart")}</h2>
          </div>
          <button aria-label={T("close")} onClick={() => cart.setOpen(false)} className="grid h-11 w-11 place-items-center rounded-full border border-line-2 hover:border-gold">
            <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M6 6l12 12M18 6 6 18" /></svg>
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-6">
          {items.length === 0 ? (
            <div className="grid h-full place-items-center text-center text-mute">
              <div>
                <p className="mb-5">{T("cartEmpty")}</p>
                <Link href="/shop" className="btn-gold" tabIndex={open ? 0 : -1}>
                  {T("startShopping")}
                </Link>
              </div>
            </div>
          ) : (
            items.map((it) => (
              <div key={it.productId} className="flex gap-4 border-b border-line py-5">
                <div className="relative grid h-20 w-20 shrink-0 place-items-center overflow-hidden rounded-2xl bg-[radial-gradient(circle_at_50%_60%,var(--stage1),var(--color-coal-2)_75%)]">
                  <ProductVisual name={it.name} image={it.image} seed={it.productId} scale={0.35} />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="font-serif text-xs tracking-[.2em] text-mute">{it.brand}</div>
                  <div className="truncate" dir="auto">{it.name}</div>
                  <div className="mt-2 flex items-center justify-between">
                    <div className="flex items-center gap-1 rounded-full border border-line-2 p-1">
                      <button aria-label={T("dec")} onClick={() => cart.setQty(it.productId, it.qty - 1)} className="h-8 w-8 rounded-full hover:bg-line">−</button>
                      <span className="min-w-7 text-center font-serif text-lg">{it.qty}</span>
                      <button aria-label={T("inc")} onClick={() => cart.setQty(it.productId, it.qty + 1)} className="h-8 w-8 rounded-full bg-line hover:bg-line-2">+</button>
                    </div>
                    <span className="font-serif text-xl text-gold">{money(it.price * it.qty)}</span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
        {items.length > 0 && (
          <div className="border-t border-line p-6">
            <div className="mb-4 flex justify-between text-lg">
              <span>{T("total")}</span>
              <span className="font-serif text-2xl text-gold">{money(total)}</span>
            </div>
            <div className="grid gap-3">
              <Link href="/checkout" className="btn-gold w-full">{T("checkout")}</Link>
              <Link href="/cart?mode=wholesale" className="btn-ghost w-full">{T("iAmTrader")}</Link>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
