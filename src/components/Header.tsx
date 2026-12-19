"use client";
/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { cart, useCart } from "@/lib/cart";

const NAV = [
  { href: "/", t: "الرئيسية" },
  { href: "/shop", t: "المتجر" },
  { href: "/brands", t: "الماركات" },
  { href: "/training", t: "التدريب" },
  { href: "/services", t: "الخدمات" },
  { href: "/offers", t: "العروض" },
  { href: "/about", t: "من نحن" },
  { href: "/contact", t: "تواصل" },
];

const icon = "grid h-11 w-11 place-items-center rounded-full border border-line-2 text-cream transition-colors hover:border-gold hover:text-gold";

export function Header({ ticker }: { ticker: string[] }) {
  const path = usePathname();
  const router = useRouter();
  const { items, bump } = useCart();
  const count = items.reduce((s, i) => s + i.qty, 0);
  const [scrolled, setScrolled] = useState(false);
  const [menu, setMenu] = useState(false);
  const [search, setSearch] = useState(false);
  const [q, setQ] = useState("");

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 40);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  useEffect(() => setMenu(false), [path]);

  if (path.startsWith("/admin")) return null;
  const active = (h: string) => (h === "/" ? path === "/" : path.startsWith(h));
  const loop = [...ticker, ...ticker];

  return (
    <>
      <div className="flex h-9 items-center overflow-hidden bg-gold text-[13px] font-medium text-ink" aria-hidden="true">
        <div className="marq flex gap-14 whitespace-nowrap px-7">
          {loop.map((t, i) => (
            <span key={i} className="flex items-center gap-14">
              {t}
              <span>✦</span>
            </span>
          ))}
        </div>
      </div>
      <header
        className={`sticky top-0 z-50 transition-all duration-500 ${scrolled ? "border-b border-line bg-ink/80 backdrop-blur-xl" : "border-b border-transparent bg-transparent"}`}
      >
        <div className={`mx-auto flex max-w-[1360px] items-center gap-6 px-5 transition-all duration-500 md:px-10 ${scrolled ? "py-3" : "py-5"}`}>
          <Link href="/" aria-label="Star Nation Cosmetics — الرئيسية" className="shrink-0">
            <img src="/logo-cream.png" alt="Star Nation Cosmetics" className={`w-auto transition-all duration-500 ${scrolled ? "h-10" : "h-14"}`} />
          </Link>
          <nav className="hidden flex-1 flex-wrap gap-7 text-[15px] xl:flex" aria-label="القائمة الرئيسية">
            {NAV.map((n) => (
              <Link
                key={n.href}
                href={n.href}
                className={`relative pb-1.5 transition-colors ${active(n.href) ? "text-cream" : "text-sand hover:text-cream"}`}
              >
                {n.t}
                <span className={`absolute inset-x-0 -bottom-0.5 h-px origin-right bg-gold transition-transform duration-500 ${active(n.href) ? "scale-x-100" : "scale-x-0"}`} />
              </Link>
            ))}
          </nav>
          <div className="ms-auto flex items-center gap-2.5 xl:ms-0">
            <button aria-label="بحث" className={icon} onClick={() => setSearch((s) => !s)}>
              <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
            </button>
            <Link href="/account" aria-label="حسابي" className={icon}>
              <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><circle cx="12" cy="8" r="4" /><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6" /></svg>
            </Link>
            <button id="cart-button" aria-label={`السلة (${count})`} className={`${icon} relative`} onClick={() => cart.setOpen(true)}>
              <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M5 8h14l-1.2 12H6.2z" /><path d="M9 8V6a3 3 0 0 1 6 0v2" /></svg>
              {count > 0 && (
                <span key={bump} className="pop absolute -left-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-gold px-1 text-[11px] font-bold text-ink">
                  {count}
                </span>
              )}
            </button>
            <Link href="/cart?mode=wholesale" className="hidden h-11 items-center rounded-full bg-cream px-5 text-sm font-bold text-ink transition-colors hover:bg-gold md:flex">
              طلب عرض سعر
            </Link>
            <button aria-label="القائمة" aria-expanded={menu} className={`${icon} xl:hidden`} onClick={() => setMenu((m) => !m)}>
              <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
                {menu ? <path d="M6 6l12 12M18 6 6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
              </svg>
            </button>
          </div>
        </div>
        {search && (
          <form
            className="mx-auto max-w-[1360px] px-5 pb-4 md:px-10"
            onSubmit={(e) => {
              e.preventDefault();
              if (q.trim()) router.push(`/search?q=${encodeURIComponent(q.trim())}`);
              setSearch(false);
            }}
          >
            <label className="flex h-14 items-center gap-3 rounded-full border border-gold/60 bg-coal px-6">
              <span className="sr-only">ابحث</span>
              <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#C9A96E" strokeWidth="1.6"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
              <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="ابحث عن منتج، ماركة أو قسم…" className="flex-1 bg-transparent text-cream outline-none placeholder:text-mute" />
            </label>
          </form>
        )}
        {menu && (
          <nav className="border-t border-line bg-ink/95 px-5 pb-6 pt-2 backdrop-blur-xl xl:hidden" aria-label="القائمة">
            {NAV.map((n, i) => (
              <Link key={n.href} href={n.href} className="rise flex h-12 items-center border-b border-line text-lg text-cream" style={{ animationDelay: `${i * 40}ms` }}>
                {n.t}
              </Link>
            ))}
            <Link href="/cart?mode=wholesale" className="btn-gold mt-5 w-full">
              طلب عرض سعر جملة
            </Link>
          </nav>
        )}
      </header>
    </>
  );
}
