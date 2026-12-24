/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { getDepartments, getSettings } from "@/lib/catalog";
import { pick } from "@/lib/i18n";
import { getT } from "@/lib/lang-server";
import { SocialLinks } from "./Social";

export async function Footer() {
  const [depts, s, { lang, T }] = await Promise.all([getDepartments(), getSettings(), getT()]);
  const social = [
    { k: "instagram", t: "Instagram" },
    { k: "facebook", t: "Facebook" },
    { k: "tiktok", t: "TikTok" },
    { k: "snapchat", t: "Snapchat" },
  ].filter((x) => s[x.k]);
  return (
    <footer className="mt-10 border-t border-line bg-[var(--deep)]">
      <div className="mx-auto grid max-w-none gap-10 px-5 pb-8 pt-16 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr] md:px-10">
        <div>
          <img src="/logo-cream.png" alt="Star Nation Cosmetics" className="logo-night h-24 w-auto" />
          <img src="/logo-dark.png" alt="Star Nation Cosmetics" className="logo-day h-24 w-auto" />
          <p className="mt-5 max-w-xs leading-8 text-mute">{T("footerAbout")}</p>
          <SocialLinks s={{ instagram: s.instagram, facebook: s.facebook, tiktok: s.tiktok, snapchat: s.snapchat }} className="mt-6" />
        </div>
        <div>
          <h2 className="mb-4 font-medium text-gold">{T("shop")}</h2>
          <ul className="grid gap-2.5 text-sm text-sand">
            {depts.map((d) => (
              <li key={d.id}><Link href={`/shop/${d.slug}`} className="hover:text-cream">{pick(d, "name", lang)}</Link></li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="mb-4 font-medium text-gold">{T("forPros")}</h2>
          <ul className="grid gap-2.5 text-sm text-sand">
            <li><Link href="/cart?mode=wholesale" className="hover:text-cream">{T("quoteWholesale")}</Link></li>
            <li><Link href="/account" className="hover:text-cream">{T("myOrders")}</Link></li>
            <li><Link href="/training" className="hover:text-cream">{T("courses")}</Link></li>
            <li><Link href="/services" className="hover:text-cream">{T("boxFree")}</Link></li>
            <li><Link href="/offers" className="hover:text-cream">{T("boxOffers")}</Link></li>
          </ul>
        </div>
        <div>
          <h2 className="mb-4 font-medium text-gold">{T("contact")}</h2>
          <ul className="grid gap-2.5 text-sm text-sand">
            {s.whatsapp && <li><a href={`https://wa.me/${s.whatsapp.replace(/\D/g, "")}`} className="hover:text-cream" dir="ltr">WhatsApp {s.whatsapp}</a></li>}
            {s.phone && <li><a href={`tel:${s.phone}`} className="hover:text-cream" dir="ltr">{s.phone}</a></li>}
            {s.address && <li>{s.address}</li>}
            {social.map((x) => (
              <li key={x.k}><a href={s[x.k]} target="_blank" rel="noreferrer" className="hover:text-cream">{x.t}</a></li>
            ))}
            <li><Link href="/contact" className="hover:text-cream">{T("contactPage")}</Link></li>
          </ul>
        </div>
      </div>
      <div className="mx-auto flex max-w-none flex-wrap justify-between gap-3 border-t border-[var(--line-soft)] px-5 py-6 text-[13px] text-taupe md:px-10">
        <span>© {new Date().getFullYear()} Star Nation Cosmetics</span>
        <a href="https://themanager101.com/ar#top" target="_blank" rel="noreferrer" className="hover:text-gold">Designed &amp; built by The Manager</a>
      </div>
    </footer>
  );
}
