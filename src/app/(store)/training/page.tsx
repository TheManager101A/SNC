import { ContactCta } from "@/components/ContactCta";
import { FeatureGrid, InfoHero } from "@/components/InfoHero";
import { getT } from "@/lib/lang-server";
import { tri } from "@/lib/tri";

export const metadata = { title: "Training" };
export const dynamic = "force-dynamic";

export default async function TrainingPage() {
  const { lang: l } = await getT();
  return (
    <>
      <InfoHero eyebrow="TRAINING" title={tri(l, { ar: "دورات تعليمية للمحترفين", en: "Courses for professionals", ru: "Курсы для профессионалов" })} lead={tri(l, { ar: "تدريب عملي على الأجهزة والمنتجات التي نوفّرها — للعاملين في الصالونات ومن يبدأ مشواره في عالم التجميل.", en: "Hands-on training on the devices and products we supply — for salon staff and anyone starting out in beauty.", ru: "Практическое обучение работе с нашими аппаратами и продукцией — для мастеров салонов и начинающих." })} />
      <FeatureGrid items={[
        { t: tri(l, { ar: "العناية بالبشرة", en: "Skin care", ru: "Уход за кожей" }), d: tri(l, { ar: "بروتوكولات العلاج واستخدام المنتجات الاحترافية.", en: "Treatment protocols and professional product use.", ru: "Протоколы процедур и профессиональная продукция." }) },
        { t: tri(l, { ar: "الأظافر والقدم", en: "Nails & feet", ru: "Ногти и стопы" }), d: tri(l, { ar: "الجل، الباديكير، والتعامل مع الأجهزة والمواد الأولية.", en: "Gel, pedicure, devices and raw materials.", ru: "Гель, педикюр, аппараты и материалы." }) },
        { t: tri(l, { ar: "الرموش", en: "Lashes", ru: "Ресницы" }), d: tri(l, { ar: "تقنيات التركيب والعناية والمستلزمات.", en: "Application techniques, care and supplies.", ru: "Техники наращивания, уход и материалы." }) },
        { t: tri(l, { ar: "الأجهزة والليزر", en: "Devices & laser", ru: "Аппараты и лазер" }), d: tri(l, { ar: "تشغيل آمن للأجهزة وإعداداتها.", en: "Safe operation and device settings.", ru: "Безопасная работа и настройки аппаратов." }) },
      ]} />
      <ContactCta text={tri(l, { ar: "احجز مكانك في الدورة القادمة", en: "Book your seat in the next course", ru: "Запишитесь на ближайший курс" })} />
    </>
  );
}
