"use client";
import { useState } from "react";
import { cart } from "@/lib/cart";

type P = { id: string; slug: string; name: string; brand: string | null; size: string | null; price: number; image: string | null; stock: number };

export function AddToCart({ p }: { p: P }) {
  const [qty, setQty] = useState(1);
  const out = p.stock <= 0;
  const item = { productId: p.id, slug: p.slug, name: p.name, brand: p.brand, size: p.size, price: p.price, image: p.image };
  return (
    <div className="flex flex-wrap items-center gap-3">
      <div className="flex h-14 items-center gap-1 rounded-full border border-line-2 p-1.5">
        <button aria-label="إنقاص" onClick={() => setQty((q) => Math.max(1, q - 1))} className="h-11 w-11 rounded-full text-xl hover:bg-line">−</button>
        <span className="min-w-10 text-center font-serif text-2xl" aria-live="polite">{qty}</span>
        <button aria-label="زيادة" onClick={() => setQty((q) => Math.min(999, q + 1))} className="h-11 w-11 rounded-full bg-line text-xl hover:bg-line-2">+</button>
      </div>
      <button disabled={out} onClick={() => cart.add(item, qty)} className="btn-gold shine h-14 flex-1 px-10 text-base">
        {out ? "نفد المخزون" : "أضف إلى السلة"}
      </button>
    </div>
  );
}
