import { BrandsBrowser, type BB, type BGroup } from "@/components/BrandsBrowser";
import { getBrands, getDepartmentBrands, getDepartments, type Brand } from "@/lib/catalog";
import { pick, type Lang } from "@/lib/i18n";
import { getT } from "@/lib/lang-server";
import { tri } from "@/lib/tri";

export const metadata = { title: "Brands" };
export const dynamic = "force-dynamic";

const toBB = (b: Brand & { count?: number }, lang: Lang, href: string): BB => ({
  id: b.id, slug: b.slug, name: b.name, name_ar: b.name_ar, logo: b.logo_url, cover: b.cover_url, count: b.count, href,
  desc: pick(b, "description", lang, "description") || (lang === "ar" ? b.name_ar ?? "" : ""),
});

export default async function BrandsPage() {
  const [brands, depts, { lang, T }] = await Promise.all([getBrands(), getDepartments(), getT()]);
  const groups: BGroup[] = (await Promise.all(depts.map(async (d) => {
    const list = await getDepartmentBrands(d.id);
    return { slug: d.slug, name: pick(d, "name", lang), nameEn: d.name_en, accent: d.accent, href: `/shop/${d.slug}`, brands: list.map((b) => toBB(b, lang, `/shop/${d.slug}/${b.slug}`)) };
  }))).filter((g) => g.brands.length > 0);
  const placed = new Set(groups.flatMap((g) => g.brands.map((b) => b.id)));
  const rest = brands.filter((b) => !placed.has(b.id)).map((b) => toBB(b, lang, `/brands/${b.slug}`));
  const L = {
    search: tri(lang, { ar: "ابحث عن ماركة…", en: "Search for a brand…", ru: "Поиск бренда…", he: "חיפוש מותג…" }),
    all: T("all"),
    none: tri(lang, { ar: "لا توجد ماركة بهذا الاسم", en: "No brand matches your search", ru: "Бренд не найден", he: "לא נמצא מותג" }),
    soon: tri(lang, { ar: "قريباً", en: "Soon", ru: "Скоро", he: "בקרוב" }),
    view: T("viewProducts"),
    results: tri(lang, { ar: "ماركة", en: "brands", ru: "брендов", he: "מותגים" }),
  };
  return (
    <div className="mx-auto max-w-none px-4 pb-24 pt-10 sm:px-6 lg:px-10 2xl:px-16">
      <p className="eyebrow rise mb-2.5">OUR BRANDS</p>
      <h1 className="rise mb-8 font-display text-5xl font-semibold" style={{ animationDelay: ".1s" }}>{T("ourBrands")}</h1>
      <BrandsBrowser groups={groups} rest={rest} L={L} />
    </div>
  );
}
