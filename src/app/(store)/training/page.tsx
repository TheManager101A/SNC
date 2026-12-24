import { ContactCta } from "@/components/ContactCta";
import { InfoHero } from "@/components/InfoHero";
import { ProgramList } from "@/components/Programs";
import { getPrograms } from "@/lib/catalog";
import { getT } from "@/lib/lang-server";
import { tri } from "@/lib/tri";

export const metadata = { title: "Training" };
export const dynamic = "force-dynamic";

export default async function TrainingPage() {
  const [{ lang: l }, items] = await Promise.all([getT(), getPrograms("course")]);
  return (
    <>
      <InfoHero eyebrow="TRAINING" title={tri(l, { ar: "دورات تعليمية للمحترفين", en: "Courses for professionals", ru: "Курсы для профессионалов", he: "קורסים לאנשי מקצוע" })} lead={tri(l, { ar: "تدريب عملي على الأجهزة والمنتجات التي نوفّرها — للعاملين في الصالونات ومن يبدأ مشواره في عالم التجميل.", en: "Hands-on training on the devices and products we supply — for salon staff and anyone starting out in beauty.", ru: "Практическое обучение работе с нашими аппаратами и продукцией — для мастеров салонов и начинающих.", he: "הדרכה מעשית על המכשירים והמוצרים שלנו — לצוותי סלונים ולמתחילים בתחום היופי." })} />
      <ProgramList items={items} lang={l} />
      <ContactCta text={tri(l, { ar: "احجز مكانك في الدورة القادمة", en: "Book your seat in the next course", ru: "Запишитесь на ближайший курс", he: "הירשמו לקורס הקרוב" })} />
    </>
  );
}
