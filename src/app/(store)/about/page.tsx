import { ContactCta } from "@/components/ContactCta";
import { InfoHero } from "@/components/InfoHero";
import { getBrands, getSettings } from "@/lib/catalog";

export const metadata = { title: "من نحن" };
export const dynamic = "force-dynamic";

export default async function AboutPage() {
  const [s, brands] = await Promise.all([getSettings(), getBrands()]);
  return (
    <>
      <InfoHero eyebrow="ABOUT US" title="ستار نيشن كوزمتكس" lead={s.about || ""} />
      {brands.length > 0 && (
        <div className="mx-auto max-w-[1360px] px-5 py-20 md:px-10">
          <h2 className="reveal mb-8 font-display text-3xl">الماركات التي نمثّلها</h2>
          <div className="reveal flex flex-wrap gap-4">
            {brands.map((b) => <a key={b.id} href={`/brands/${b.slug}`} className="rounded-full border border-line-2 px-6 py-3 font-serif text-2xl tracking-[.12em] hover:border-gold hover:text-gold-2">{b.name}</a>)}
          </div>
        </div>
      )}
      <ContactCta text="يسعدنا تواصلك معنا" />
    </>
  );
}
