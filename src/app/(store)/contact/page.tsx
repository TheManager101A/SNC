import { InfoHero } from "@/components/InfoHero";
import { getSettings } from "@/lib/catalog";
import { getT } from "@/lib/lang-server";
import { tri } from "@/lib/tri";

export const metadata = { title: "Contact" };
export const dynamic = "force-dynamic";

export default async function ContactPage() {
  const [s, { lang: l }] = await Promise.all([getSettings(), getT()]);
  const wa = s.whatsapp?.replace(/\D/g, "");
  const follow = tri(l, { ar: "تابعنا", en: "Follow us", ru: "Подписаться", he: "עקבו אחרינו" });
  const rows = [
    wa && { t: "WhatsApp", v: s.whatsapp, href: `https://wa.me/${wa}`, ltr: true },
    s.phone && { t: tri(l, { ar: "اتصال", en: "Phone", ru: "Телефон", he: "טלפון" }), v: s.phone, href: `tel:${s.phone}`, ltr: true },
    s.address && { t: tri(l, { ar: "العنوان", en: "Address", ru: "Адрес", he: "כתובת" }), v: s.address },
    s.instagram && { t: "Instagram", v: follow, href: s.instagram },
    s.facebook && { t: "Facebook", v: follow, href: s.facebook },
    s.tiktok && { t: "TikTok", v: follow, href: s.tiktok },
    s.snapchat && { t: "Snapchat", v: follow, href: s.snapchat },
  ].filter(Boolean) as { t: string; v: string; href?: string; ltr?: boolean }[];
  return (
    <>
      <InfoHero eyebrow="CONTACT" title={tri(l, { ar: "تواصل معنا", en: "Contact us", ru: "Свяжитесь с нами", he: "צרו קשר" })} lead={tri(l, { ar: "للاستفسار عن المنتجات، أسعار الجملة، الدورات أو الخدمات — نحن هنا.", en: "Questions about products, wholesale prices, courses or services — we're here.", ru: "Вопросы о продукции, оптовых ценах, курсах и услугах — мы на связи.", he: "שאלות על מוצרים, מחירים סיטונאיים, קורסים או שירותים — אנחנו כאן." })} />
      <div className="mx-auto grid max-w-none gap-5 px-4 py-20 sm:grid-cols-2 sm:px-6 lg:grid-cols-3 lg:px-10 2xl:px-16">
        {rows.length === 0 && <p className="text-mute">{tri(l, { ar: "بيانات التواصل تُضاف قريباً.", en: "Contact details coming soon.", ru: "Контакты скоро появятся.", he: "פרטי הקשר יתווספו בקרוב." })}</p>}
        {rows.map((r, k) => {
          const inner = (<><p className="text-sm text-mute">{r.t}</p><p className="mt-2 font-display text-2xl" dir={r.ltr ? "ltr" : undefined}>{r.v}</p></>);
          return r.href ? (
            <a key={r.t} href={r.href} target="_blank" rel="noreferrer" className="reveal rounded-3xl border border-line bg-coal p-7 transition-colors hover:border-gold/60" style={{ transitionDelay: `${k * 60}ms` }}>{inner}</a>
          ) : (
            <div key={r.t} className="reveal rounded-3xl border border-line bg-coal p-7">{inner}</div>
          );
        })}
      </div>
    </>
  );
}
