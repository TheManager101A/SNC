"use client";
import Link from "next/link";
import { useRef, useState } from "react";
import { cart } from "@/lib/cart";
import { money } from "@/lib/format";
import type { Product } from "@/lib/catalog";
import { ProductVisual } from "./ProductVisual";

/** Flies a small gold dot from the button to the cart icon in the header. */
function flyToCart(from: HTMLElement) {
  const target = document.getElementById("cart-button");
  if (!target || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const a = from.getBoundingClientRect();
  const b = target.getBoundingClientRect();
  const dot = document.createElement("span");
  dot.style.cssText = `position:fixed;z-index:80;left:${a.left + a.width / 2 - 9}px;top:${a.top + a.height / 2 - 9}px;width:18px;height:18px;border-radius:50%;background:#C9A96E;box-shadow:0 0 24px #C9A96E;pointer-events:none`;
  document.body.appendChild(dot);
  dot
    .animate(
      [
        { transform: "translate(0,0) scale(1)", opacity: 1 },
        { transform: `translate(${(b.left - a.left) / 2}px,${b.top - a.top - 120}px) scale(1.3)`, opacity: 1, offset: 0.45 },
        { transform: `translate(${b.left - a.left}px,${b.top - a.top}px) scale(.3)`, opacity: 0.2 },
      ],
      { duration: 850, easing: "cubic-bezier(.5,0,.3,1)" },
    )
    .finished.then(() => dot.remove());
}

export function ProductCard({ p, index = 0 }: { p: Product; index?: number }) {
  const ref = useRef<HTMLElement>(null);
  const [added, setAdded] = useState(false);

  const onMove = (e: React.PointerEvent) => {
    const el = ref.current;
    if (!el || e.pointerType !== "mouse") return;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    el.style.transform = `perspective(900px) rotateY(${x * 8}deg) rotateX(${-y * 8}deg) translateY(-6px)`;
    el.style.setProperty("--gx", `${(x + 0.5) * 100}%`);
    el.style.setProperty("--gy", `${(y + 0.5) * 100}%`);
  };
  const onLeave = () => {
    if (ref.current) ref.current.style.transform = "";
  };

  const add = (e: React.MouseEvent<HTMLButtonElement>) => {
    flyToCart(e.currentTarget);
    cart.add(
      { productId: p.id, slug: p.slug, name: p.name_ar, brand: p.brand?.name ?? null, size: p.size_label, price: Number(p.price), image: p.image_url },
      1,
      false,
    );
    setAdded(true);
    setTimeout(() => setAdded(false), 1600);
  };

  const out = p.stock <= 0;
  return (
    <article
      ref={ref}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      className="tilt group reveal relative flex flex-col overflow-hidden rounded-[26px] border border-line bg-coal-2 hover:border-[#4A3F33]"
      style={{ transitionDelay: `${(index % 4) * 70}ms` }}
    >
      <Link href={`/p/${p.slug}`} className="relative grid h-64 place-items-center overflow-hidden" aria-label={p.name_ar}>
        <span
          aria-hidden="true"
          className="absolute inset-0 transition-opacity duration-500"
          style={{ background: "radial-gradient(circle at var(--gx,50%) var(--gy,62%), #3A2E25, #17130F 70%)" }}
        />
        <span aria-hidden="true" className="orbit absolute h-[300px] w-[300px] rounded-full border border-dashed border-[#2E2721] opacity-0 transition-opacity duration-700 group-hover:opacity-100" />
        {p.tag && <span className="absolute right-4 top-4 z-10 rounded-full bg-gold px-3 py-1 text-xs font-bold text-ink">{p.tag}</span>}
        {out && <span className="absolute left-4 top-4 z-10 rounded-full border border-line-2 bg-ink/80 px-3 py-1 text-xs text-sand">نفد المخزون</span>}
        <ProductVisual name={p.name_ar} image={p.image_url} seed={p.id} label={p.name_en?.split(" ")[0] || p.brand?.name} />
      </Link>
      <div className="flex flex-1 flex-col p-5">
        <div className="font-serif text-xs tracking-[.2em] text-mute">
          {p.brand?.name ?? "STAR NATION"}
          {p.size_label ? ` · ${p.size_label}` : ""}
        </div>
        <h3 className="mb-4 mt-1.5 min-h-[2.8em] text-[16.5px] leading-snug text-cream">
          <Link href={`/p/${p.slug}`} className="hover:text-gold-2">
            {p.name_ar}
          </Link>
        </h3>
        <div className="mt-auto flex items-center justify-between gap-3">
          <div className="flex items-baseline gap-2">
            <span className="font-serif text-[25px] text-gold">{money(p.price)}</span>
            {p.compare_price && Number(p.compare_price) > Number(p.price) && (
              <span className="text-sm text-mute line-through">{money(p.compare_price)}</span>
            )}
          </div>
          <button
            onClick={add}
            disabled={out}
            aria-label={`أضف ${p.name_ar} إلى السلة`}
            className={`shine grid h-11 min-w-11 place-items-center rounded-full px-3 font-bold transition-colors disabled:opacity-40 ${added ? "bg-gold-2 text-ink" : "bg-cream text-ink hover:bg-gold"}`}
          >
            {added ? (
              <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2"><path d="M5 12l5 5 9-10" /></svg>
            ) : (
              <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 5v14M5 12h14" /></svg>
            )}
          </button>
        </div>
      </div>
    </article>
  );
}
