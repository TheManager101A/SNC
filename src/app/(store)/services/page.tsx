import { ContactCta } from "@/components/ContactCta";
import { InfoHero } from "@/components/InfoHero";
import { ProgramList } from "@/components/Programs";
import { getPrograms } from "@/lib/catalog";
import { getT } from "@/lib/lang-server";
import { tri } from "@/lib/tri";

export const metadata = { title: "Services" };
export const dynamic = "force-dynamic";

export default async function ServicesPage() {
  const [{ lang: l }, items] = await Promise.all([getT(), getPrograms("service")]);
  return (
    <>
      <InfoHero eyebrow="FREE SERVICES" title={tri(l, { ar: "خدمات مجانية لعملائنا", en: "Free services for our clients", ru: "Бесплатные услуги для клиентов", he: "שירותים חינם ללקוחותינו" })} lead={tri(l, { ar: "لأن علاقتنا معك لا تنتهي عند البيع: صيانة، تجديد معدات، وتجهيز صالونات من الخطوة الأولى.", en: "Our relationship doesn't end at the sale: maintenance, equipment renewal and salon setup from step one.", ru: "Мы рядом и после покупки: сервис, обновление оборудования и оснащение салонов с нуля.", he: "הקשר איתנו לא נגמר במכירה: תחזוקה, חידוש ציוד והקמת סלונים מהצעד הראשון." })} />
      <ProgramList items={items} lang={l} />
      <ContactCta text={tri(l, { ar: "اطلب خدمة الآن", en: "Request a service", ru: "Заказать услугу", he: "הזמינו שירות" })} />
    </>
  );
}
