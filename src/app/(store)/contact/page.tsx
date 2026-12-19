import { InfoHero } from "@/components/InfoHero";
import { getSettings } from "@/lib/catalog";

export const metadata = { title: "تواصل معنا" };
export const dynamic = "force-dynamic";

export default async function ContactPage() {
  const s = await getSettings();
  const wa = s.whatsapp?.replace(/\D/g, "");
  const rows = [
    wa && { t: "واتساب", v: s.whatsapp, href: `https://wa.me/${wa}`, ltr: true },
    s.phone && { t: "اتصال", v: s.phone, href: `tel:${s.phone}`, ltr: true },
    s.address && { t: "العنوان", v: s.address },
    s.instagram && { t: "Instagram", v: "تابعنا", href: s.instagram },
    s.facebook && { t: "Facebook", v: "تابعنا", href: s.facebook },
    s.tiktok && { t: "TikTok", v: "تابعنا", href: s.tiktok },
  ].filter(Boolean) as { t: string; v: string; href?: string; ltr?: boolean }[];
  return (
    <>
      <InfoHero eyebrow="CONTACT" title="تواصل معنا" lead="للاستفسار عن المنتجات، أسعار الجملة، الدورات أو الخدمات — نحن هنا." />
      <div className="mx-auto grid max-w-[1360px] gap-5 px-5 py-20 sm:grid-cols-2 lg:grid-cols-3 md:px-10">
        {rows.length === 0 && <p className="text-mute">بيانات التواصل تُضاف قريباً.</p>}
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
