import { ContactCta } from "@/components/ContactCta";
import { FeatureGrid, InfoHero } from "@/components/InfoHero";

export const metadata = { title: "التدريب" };
export const dynamic = "force-dynamic";

export default function TrainingPage() {
  return (
    <>
      <InfoHero eyebrow="TRAINING" title="دورات تعليمية للمحترفين" lead="تدريب عملي على الأجهزة والمنتجات التي نوفّرها — للعاملين في الصالونات ومن يبدأ مشواره في عالم التجميل." />
      <FeatureGrid items={[
        { t: "العناية بالبشرة", d: "بروتوكولات العلاج واستخدام المنتجات الاحترافية." },
        { t: "الأظافر", d: "الجل، التركيب، والتعامل مع الأجهزة والمواد الأولية." },
        { t: "الرموش", d: "تقنيات التركيب والعناية والمستلزمات." },
        { t: "الأجهزة والليزر", d: "تشغيل آمن للأجهزة وإعداداتها." },
      ]} />
      <ContactCta text="احجز مكانك في الدورة القادمة" />
    </>
  );
}
