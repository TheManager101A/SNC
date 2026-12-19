import { getSettings } from "@/lib/catalog";
import { getT } from "@/lib/lang-server";

export async function ContactCta({ text }: { text: string }) {
  const [s, { lang, T }] = await Promise.all([getSettings(), getT()]);
  const wa = s.whatsapp?.replace(/\D/g, "");
  return (
    <div className="mx-auto max-w-none px-5 pb-20 md:px-10">
      <div data-theme="dark" className="reveal flex flex-wrap items-center justify-between gap-6 rounded-[32px] bg-[linear-gradient(120deg,#C9A96E,#E6CFA0_55%,#B08F57)] p-10 text-ink">
        <p className="font-display text-3xl">{text}</p>
        <div className="flex flex-wrap gap-3">
          {wa && <a href={`https://wa.me/${wa}`} target="_blank" rel="noreferrer" className="btn-dark h-14 px-8">WhatsApp</a>}
          {s.phone && <a href={`tel:${s.phone}`} className="btn-dark h-14 px-8">{({ ar: "اتصال", en: "Call", ru: "Позвонить", he: "התקשרו" })[lang]}</a>}
          <a href="/contact" className="inline-flex h-14 items-center rounded-full border border-ink/40 px-8 font-bold">{T("contactPage")}</a>
        </div>
      </div>
    </div>
  );
}
