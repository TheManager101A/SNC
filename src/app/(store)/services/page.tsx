import { ContactCta } from "@/components/ContactCta";
import { FeatureGrid, InfoHero } from "@/components/InfoHero";
import { getT } from "@/lib/lang-server";
import { tri } from "@/lib/tri";

export const metadata = { title: "Services" };
export const dynamic = "force-dynamic";

export default async function ServicesPage() {
  const { lang: l } = await getT();
  return (
    <>
      <InfoHero eyebrow="FREE SERVICES" title={tri(l, { ar: "خدمات مجانية لعملائنا", en: "Free services for our clients", ru: "Бесплатные услуги для клиентов", he: "שירותים חינם ללקוחותינו" })} lead={tri(l, { ar: "لأن علاقتنا معك لا تنتهي عند البيع: صيانة، تجديد معدات، وتجهيز صالونات من الخطوة الأولى.", en: "Our relationship doesn't end at the sale: maintenance, equipment renewal and salon setup from step one.", ru: "Мы рядом и после покупки: сервис, обновление оборудования и оснащение салонов с нуля.", he: "הקשר איתנו לא נגמר במכירה: תחזוקה, חידוש ציוד והקמת סלונים מהצעד הראשון." })} />
      <FeatureGrid items={[
        { t: tri(l, { ar: "دورات تعليمية", en: "Training courses", ru: "Обучение", he: "קורסים" }), d: tri(l, { ar: "تدريب على استخدام المنتجات والأجهزة.", en: "Training on products and devices.", ru: "Обучение работе с продукцией и аппаратами.", he: "הדרכה על מוצרים ומכשירים." }) },
        { t: tri(l, { ar: "صيانة", en: "Maintenance", ru: "Сервис", he: "תחזוקה" }), d: tri(l, { ar: "فحص وصيانة أجهزة التجميل والليزر.", en: "Inspection and repair of beauty and laser devices.", ru: "Диагностика и ремонт аппаратов и лазеров.", he: "בדיקה ותיקון של מכשירי יופי ולייזר." }) },
        { t: tri(l, { ar: "تجديد معدات", en: "Equipment renewal", ru: "Обновление оборудования", he: "חידוש ציוד" }), d: tri(l, { ar: "إعادة الأجهزة والمعدات لأفضل حال.", en: "Bringing devices and equipment back to top shape.", ru: "Восстановление оборудования.", he: "החזרת מכשירים וציוד למצב מעולה." }) },
        { t: tri(l, { ar: "تجهيز صالونات", en: "Salon setup", ru: "Оснащение салонов", he: "הקמת סלונים" }), d: tri(l, { ar: "من الخطوة الأولى حتى الافتتاح: التخطيط، الأجهزة، والمنتجات.", en: "From step one to opening day: planning, devices and products.", ru: "От идеи до открытия: планирование, аппараты, продукция.", he: "מהצעד הראשון ועד הפתיחה: תכנון, מכשירים ומוצרים." }) },
      ]} />
      <ContactCta text={tri(l, { ar: "اطلب خدمة الآن", en: "Request a service", ru: "Заказать услугу", he: "הזמינו שירות" })} />
    </>
  );
}
