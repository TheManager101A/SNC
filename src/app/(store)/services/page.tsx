import { ContactCta } from "@/components/ContactCta";
import { FeatureGrid, InfoHero } from "@/components/InfoHero";

export const metadata = { title: "خدمات مجانية" };
export const dynamic = "force-dynamic";

export default function ServicesPage() {
  return (
    <>
      <InfoHero eyebrow="FREE SERVICES" title="خدمات مجانية لعملائنا" lead="لأن علاقتنا معك لا تنتهي عند البيع: صيانة، تجديد معدات، وتجهيز صالونات من الخطوة الأولى." />
      <FeatureGrid items={[
        { t: "دورات تعليمية", d: "تدريب على استخدام المنتجات والأجهزة." },
        { t: "صيانة", d: "فحص وصيانة أجهزة التجميل والليزر." },
        { t: "تجديد معدات", d: "إعادة الأجهزة والمعدات لأفضل حال." },
        { t: "تجهيز صالونات", d: "من الخطوة الأولى حتى الافتتاح: التخطيط، الأجهزة، والمنتجات." },
      ]} />
      <ContactCta text="اطلب خدمة الآن" />
    </>
  );
}
