/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { getDepartments, getSettings } from "@/lib/catalog";

export async function Footer() {
  const [depts, s] = await Promise.all([getDepartments(), getSettings()]);
  const social = [
    { k: "instagram", t: "Instagram" },
    { k: "facebook", t: "Facebook" },
    { k: "tiktok", t: "TikTok" },
  ].filter((x) => s[x.k]);
  return (
    <footer className="mt-10 border-t border-line bg-[#080706]">
      <div className="mx-auto grid max-w-[1360px] gap-10 px-5 pb-8 pt-16 md:grid-cols-[1.4fr_1fr_1fr_1fr] md:px-10">
        <div>
          <img src="/logo-cream.png" alt="Star Nation Cosmetics" className="h-24 w-auto" />
          <p className="mt-5 max-w-xs leading-8 text-mute">وكيل ومورّد مستحضرات التجميل الاحترافية للأفراد والصالونات.</p>
        </div>
        <div>
          <h2 className="mb-4 font-medium text-gold">المتجر</h2>
          <ul className="grid gap-2.5 text-sm text-sand">
            {depts.map((d) => (
              <li key={d.id}><Link href={`/shop/${d.slug}`} className="hover:text-cream">{d.name_ar}</Link></li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="mb-4 font-medium text-gold">للمحترفين</h2>
          <ul className="grid gap-2.5 text-sm text-sand">
            <li><Link href="/cart?mode=wholesale" className="hover:text-cream">طلب عرض سعر جملة</Link></li>
            <li><Link href="/account" className="hover:text-cream">حسابي وطلباتي</Link></li>
            <li><Link href="/training" className="hover:text-cream">الدورات التدريبية</Link></li>
            <li><Link href="/services" className="hover:text-cream">خدمات مجانية</Link></li>
            <li><Link href="/offers" className="hover:text-cream">عروض خاصة</Link></li>
          </ul>
        </div>
        <div>
          <h2 className="mb-4 font-medium text-gold">تواصل</h2>
          <ul className="grid gap-2.5 text-sm text-sand">
            {s.whatsapp && <li><a href={`https://wa.me/${s.whatsapp.replace(/\D/g, "")}`} className="hover:text-cream" dir="ltr">WhatsApp {s.whatsapp}</a></li>}
            {s.phone && <li><a href={`tel:${s.phone}`} className="hover:text-cream" dir="ltr">{s.phone}</a></li>}
            {s.address && <li>{s.address}</li>}
            {social.map((x) => (
              <li key={x.k}><a href={s[x.k]} target="_blank" rel="noreferrer" className="hover:text-cream">{x.t}</a></li>
            ))}
            <li><Link href="/contact" className="hover:text-cream">صفحة التواصل</Link></li>
          </ul>
        </div>
      </div>
      <div className="mx-auto flex max-w-[1360px] flex-wrap justify-between gap-3 border-t border-[#1A1613] px-5 py-6 text-[13px] text-taupe md:px-10">
        <span>© {new Date().getFullYear()} Star Nation Cosmetics</span>
        <a href="https://themanager101.com/ar#top" target="_blank" rel="noreferrer" className="hover:text-gold">Designed &amp; built by The Manager</a>
      </div>
    </footer>
  );
}
