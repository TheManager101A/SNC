"use client";
/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

const NAV = [
  { href: "/admin", t: "الرئيسية" },
  { href: "/admin/quotes", t: "طلبات عروض الأسعار", badge: "quotes" },
  { href: "/admin/orders", t: "الطلبات", badge: "orders" },
  { href: "/admin/products", t: "المنتجات" },
  { href: "/admin/brands", t: "الماركات" },
  { href: "/admin/departments", t: "الأقسام" },
  { href: "/admin/offers", t: "العروض والخصومات" },
  { href: "/admin/banners", t: "البنرات" },
  { href: "/admin/programs", t: "الدورات والخدمات" },
  { href: "/admin/customers", t: "التجّار والعملاء" },
  { href: "/admin/settings", t: "الإعدادات" },
] as const;

export function Sidebar({ badges, email }: { badges: { quotes: number; orders: number }; email: string }) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const active = (h: string) => (h === "/admin" ? path === "/admin" : path.startsWith(h));
  return (
    <aside className="border-e border-[#E3D7C3] bg-[#F6F0E4] text-[#1F1A16] shadow-[4px_0_24px_-18px_rgba(60,45,25,.35)] lg:sticky lg:top-0 lg:h-screen lg:w-[270px] lg:shrink-0 lg:overflow-y-auto">
      <div className="flex items-center justify-between p-5 lg:block lg:p-6">
        <Link href="/admin"><img src="/logo-dark.png" alt="Star Nation Cosmetics" className="h-12 w-auto lg:h-16" /></Link>
        <button className="grid h-11 w-11 place-items-center rounded-full border border-[#D9CDB8] lg:hidden" aria-label="القائمة" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
          <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M4 7h16M4 12h16M4 17h16" /></svg>
        </button>
      </div>
      <nav className={`${open ? "grid" : "hidden"} gap-1 px-4 pb-6 lg:grid`} aria-label="الإدارة">
        {NAV.map((n) => {
          const b = "badge" in n ? badges[n.badge] : 0;
          return (
            <Link key={n.href} href={n.href} onClick={() => setOpen(false)} className={`flex h-12 items-center justify-between rounded-2xl px-4 text-[15px] transition-colors ${active(n.href) ? "bg-[#1F1A16] font-bold text-[#F6F0E4]" : "text-[#1F1A16] hover:bg-[#EADFCB]"}`}>
              <span>{n.t}</span>
              {b > 0 && <span className={`grid h-6 min-w-6 place-items-center rounded-full px-1.5 text-xs font-bold ${active(n.href) ? "bg-gold text-ink" : "bg-[#1F1A16] text-[#F6F0E4]"}`}>{b}</span>}
            </Link>
          );
        })}
        <div className="mt-6 border-t border-[#E3D7C3] pt-5 text-sm text-[#6B5D4B]">
          <p className="truncate" dir="ltr">{email}</p>
          <div className="mt-3 flex gap-4">
            <Link href="/" className="font-bold text-[#8C6A35] hover:text-[#1F1A16]">عرض المتجر ↗</Link>
            <Link href="/account" className="hover:text-[#1F1A16]">حسابي</Link>
          </div>
        </div>
      </nav>
    </aside>
  );
}
