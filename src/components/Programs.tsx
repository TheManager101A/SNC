/* eslint-disable @next/next/no-img-element */
import { getSettings, type Program } from "@/lib/catalog";
import { money } from "@/lib/format";
import { pick, type Lang } from "@/lib/i18n";
import { tri } from "@/lib/tri";

const L = {
  new: { ar: "جديد", en: "New", ru: "Новинка", he: "חדש" },
  course: { ar: "دورة جديدة", en: "New course", ru: "Новый курс", he: "קורס חדש" },
  service: { ar: "خدمة جديدة", en: "New service", ru: "Новая услуга", he: "שירות חדש" },
  bookC: { ar: "احجز مكانك", en: "Book your seat", ru: "Записаться", he: "הרשמה" },
  bookS: { ar: "اطلب الخدمة", en: "Request service", ru: "Заказать", he: "להזמנה" },
  empty: { ar: "نجهّز القائمة، تابعنا قريباً.", en: "Coming soon — stay tuned.", ru: "Скоро — следите за новостями.", he: "בקרוב — הישארו מעודכנים." },
  free: { ar: "مجاناً", en: "Free", ru: "Бесплатно", he: "חינם" },
};

function Book({ p, wa, lang, big = false }: { p: Program; wa?: string; lang: Lang; big?: boolean }) {
  const label = tri(lang, p.kind === "course" ? L.bookC : L.bookS);
  const href = wa ? `https://wa.me/${wa}?text=${encodeURIComponent(`${pick(p, "title", lang, "title")} — Star Nation`)}` : "/contact";
  return <a href={href} target={wa ? "_blank" : undefined} rel="noreferrer" className={big ? "btn-gold shine h-14 px-8" : "inline-flex items-center gap-1.5 text-sm font-bold text-gold hover:text-gold-2"}>{label} <span aria-hidden="true" className="inline-block ltr:rotate-180">←</span></a>;
}

function Meta({ p, lang }: { p: Program; lang: Lang }) {
  const price = p.price == null ? null : Number(p.price) === 0 ? tri(lang, L.free) : money(p.price);
  if (!p.date_label && !price) return null;
  return (
    <div className="flex flex-wrap gap-2 text-sm">
      {p.date_label && <span className="inline-flex items-center gap-1.5 rounded-full border border-line-2 px-3 py-1 text-sand"><svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M3 10h18M8 3v4M16 3v4" /></svg>{p.date_label}</span>}
      {price && <span className="rounded-full bg-gold/15 px-3 py-1 font-bold text-gold">{price}</span>}
    </div>
  );
}

/** Courses or services managed from the admin: announced ones get a spotlight banner, the rest a card grid. */
export async function ProgramList({ items, lang }: { items: Program[]; lang: Lang }) {
  const s = await getSettings();
  const wa = s.whatsapp?.replace(/\D/g, "") || undefined;
  const spot = items.filter((p) => p.announce);
  const rest = items.filter((p) => !p.announce);
  if (!items.length) return <p className="px-5 py-20 text-center text-mute md:px-10">{tri(lang, L.empty)}</p>;
  return (
    <div className="mx-auto grid max-w-none gap-10 px-4 py-16 sm:px-6 lg:px-10 2xl:px-16">
      {spot.map((p) => (
        <article key={p.id} className="reveal relative grid overflow-hidden rounded-[32px] border border-gold/40 bg-coal lg:grid-cols-[1.1fr_1fr]">
          <div className="relative min-h-[260px] overflow-hidden bg-[radial-gradient(circle_at_30%_30%,var(--stage1),var(--color-coal-2)_70%)]">
            {p.image_url ? <img src={p.image_url} alt="" className="kenburns absolute inset-0 h-full w-full object-cover" /> : (
              <div aria-hidden="true" className="absolute inset-0 grid place-items-center">
                <span className="orbit absolute h-72 w-72 rounded-full border border-dashed border-[var(--orbit)]" />
                <span className="orbit-rev absolute h-48 w-48 rounded-full border border-[var(--orbit-2)]" />
                <span className="font-serif text-6xl tracking-[.2em] text-gold">{p.kind === "course" ? "CLASS" : "CARE"}</span>
              </div>
            )}
            <span className="sale-badge absolute start-5 top-5 rounded-full bg-gold px-4 py-1.5 text-sm font-bold text-ink">{tri(lang, p.kind === "course" ? L.course : L.service)}</span>
          </div>
          <div className="flex flex-col justify-center gap-5 p-8 sm:p-12">
            <h2 className="font-display text-3xl font-semibold leading-tight sm:text-4xl">{pick(p, "title", lang, "title")}</h2>
            {pick(p, "description", lang, "description") && <p className="whitespace-pre-line text-lg leading-9 text-sand">{pick(p, "description", lang, "description")}</p>}
            <Meta p={p} lang={lang} />
            <div><Book p={p} wa={wa} lang={lang} big /></div>
          </div>
        </article>
      ))}
      {rest.length > 0 && (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
          {rest.map((p, k) => (
            <article key={p.id} className="reveal card-lift group flex flex-col overflow-hidden rounded-3xl border border-line bg-coal" style={{ transitionDelay: `${(k % 4) * 70}ms` }}>
              {p.image_url && <div className="aspect-[16/10] overflow-hidden"><img src={p.image_url} alt="" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" /></div>}
              <div className="flex flex-1 flex-col gap-3 p-7">
                {!p.image_url && <div className="font-serif text-4xl text-gold">{String(k + 1).padStart(2, "0")}</div>}
                <h2 className="font-display text-2xl">{pick(p, "title", lang, "title")}</h2>
                {pick(p, "description", lang, "description") && <p className="whitespace-pre-line leading-8 text-mute">{pick(p, "description", lang, "description")}</p>}
                <Meta p={p} lang={lang} />
                <div className="mt-auto pt-2"><Book p={p} wa={wa} lang={lang} /></div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
