/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { notFound } from "next/navigation";
import { StepTracker } from "@/components/StepTracker";
import { getDepartment, getDepartmentBrands, getSections } from "@/lib/catalog";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ dept: string }> }) {
  const d = await getDepartment((await params).dept);
  return { title: d?.name_ar ?? "القسم" };
}

export default async function DeptPage({ params, searchParams }: { params: Promise<{ dept: string }>; searchParams: Promise<{ s?: string }> }) {
  const [{ dept }, { s }] = await Promise.all([params, searchParams]);
  const d = await getDepartment(dept);
  if (!d) notFound();
  const sections = await getSections(d.id);
  const section = sections.find((x) => x.slug === s);
  const brands = await getDepartmentBrands(d.id, section?.id);
  const qs = section ? `?s=${section.slug}` : "";

  return (
    <div className="mx-auto max-w-[1360px] px-5 pb-24 pt-10 md:px-10">
      <div className="mb-10 flex flex-wrap items-end justify-between gap-6">
        <div>
          <p className="eyebrow rise mb-2.5" style={{ color: d.accent }}>{d.name_en.toUpperCase()}</p>
          <h1 className="rise font-display text-5xl font-semibold md:text-[56px]" style={{ animationDelay: ".1s" }}>اختر الشركة</h1>
          <p className="rise mt-3 text-sand" style={{ animationDelay: ".2s" }}>الشركات المتوفرة في قسم {d.name_ar}</p>
        </div>
        <StepTracker step={2} dept={{ slug: d.slug, name: d.name_ar }} />
      </div>

      {sections.length > 0 && (
        <div className="rise mb-10 flex flex-wrap gap-2.5" style={{ animationDelay: ".25s" }}>
          <Link href={`/shop/${d.slug}`} className={`flex h-11 items-center rounded-full border px-5 text-sm ${!section ? "border-gold bg-gold text-ink" : "border-line-2 text-sand hover:border-gold/60"}`}>
            الكل
          </Link>
          {sections.map((x) => (
            <Link
              key={x.id}
              href={`/shop/${d.slug}?s=${x.slug}`}
              className={`flex h-11 items-center rounded-full border px-5 text-sm transition-colors ${section?.id === x.id ? "border-gold bg-gold text-ink" : "border-line-2 text-sand hover:border-gold/60"}`}
            >
              {x.name_ar}
            </Link>
          ))}
        </div>
      )}

      {brands.length === 0 ? (
        <div className="rise grid place-items-center rounded-[30px] border border-dashed border-line-2 px-6 py-24 text-center">
          <p className="font-display text-2xl">قريباً في هذا القسم</p>
          <p className="mt-3 max-w-md text-mute">نجهّز تشكيلة الشركات والمنتجات لهذا القسم. تواصل معنا إن كنت تبحث عن منتج معيّن.</p>
          <Link href="/contact" className="btn-gold mt-7">تواصل معنا</Link>
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {brands.map((b, k) => (
            <Link
              key={b.id}
              href={`/shop/${d.slug}/${b.slug}${qs}`}
              className="group rise relative grid h-[240px] place-items-center overflow-hidden rounded-[28px] border border-line bg-coal text-center transition-all duration-500 hover:-translate-y-2 hover:border-gold/60"
              style={{ animationDelay: `${k * 80}ms` }}
            >
              {b.cover_url && <img src={b.cover_url} alt="" className="absolute inset-0 h-full w-full object-cover opacity-25 transition-all duration-700 group-hover:scale-105 group-hover:opacity-40" />}
              <span aria-hidden="true" className="orbit absolute -bottom-24 -left-16 h-56 w-56 rounded-full border border-dashed border-[#4A3F33]" />
              <span aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(201,169,110,.18),transparent_60%)] opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
              <span className="absolute right-6 top-5 text-[13px] text-mute">{b.count} منتج</span>
              <div className="relative px-6">
                {b.logo_url ? (
                  <img src={b.logo_url} alt={b.name} className="mx-auto max-h-20 w-auto object-contain" />
                ) : (
                  <span className="block font-serif text-[34px] tracking-[.14em] text-cream transition-colors group-hover:text-gold-2">{b.name}</span>
                )}
                {b.description && <span className="mt-2 block text-sm text-mute">{b.description}</span>}
              </div>
              <span className="absolute bottom-5 text-sm text-gold opacity-0 transition-all duration-500 group-hover:opacity-100">عرض المنتجات ←</span>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
