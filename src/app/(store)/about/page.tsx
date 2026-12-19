import { ContactCta } from "@/components/ContactCta";
import { InfoHero } from "@/components/InfoHero";
import { getBrands, getSettings } from "@/lib/catalog";
import { getT } from "@/lib/lang-server";
import { tri } from "@/lib/tri";

export const metadata = { title: "About" };
export const dynamic = "force-dynamic";

export default async function AboutPage() {
  const [s, brands, { lang: l, T }] = await Promise.all([getSettings(), getBrands(), getT()]);
  const lead = (l === "en" ? s.about_en : l === "ru" ? s.about_ru : l === "he" ? s.about_he || s.about_en : s.about) || s.about || "";
  return (
    <>
      <InfoHero eyebrow="ABOUT US" title="Star Nation Cosmetics" lead={lead} />
      {brands.length > 0 && (
        <div className="mx-auto max-w-none px-4 py-20 sm:px-6 lg:px-10 2xl:px-16">
          <h2 className="reveal mb-8 font-display text-3xl">{T("ourBrands")}</h2>
          <div className="reveal flex flex-wrap gap-4">
            {brands.map((b) => <a key={b.id} href={`/brands/${b.slug}`} className="rounded-full border border-line-2 px-6 py-3 font-serif text-2xl tracking-[.12em] hover:border-gold hover:text-gold-2">{b.name}</a>)}
          </div>
        </div>
      )}
      <ContactCta text={tri(l, { ar: "يسعدنا تواصلك معنا", en: "We'd love to hear from you", ru: "Будем рады вашему звонку", he: "נשמח לשמוע מכם" })} />
    </>
  );
}
