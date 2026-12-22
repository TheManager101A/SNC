/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { notFound } from "next/navigation";
import { StepTracker } from "@/components/StepTracker";
import { getDepartment, getDepartmentBrands, getSections, getUsedSections } from "@/lib/catalog";
import { fitVars } from "@/lib/fit";
import { pick } from "@/lib/i18n";
import { getT } from "@/lib/lang-server";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ dept: string }> }) {
  const d = await getDepartment((await params).dept);
  return { title: d?.name_en ?? "Department" };
}

const chip = (on: boolean) => `flex h-10 items-center rounded-full border px-4 text-sm transition-colors sm:h-11 sm:px-5 ${on ? "border-gold bg-gold text-ink" : "border-line-2 text-sand hover:border-gold/60"}`;

export default async function DeptPage({ params, searchParams }: { params: Promise<{ dept: string }>; searchParams: Promise<{ s?: string }> }) {
  const [{ dept }, { s }, { lang, T }] = await Promise.all([params, searchParams, getT()]);
  const d = await getDepartment(dept);
  if (!d) notFound();
  const [all, used] = await Promise.all([getSections(d.id), getUsedSections(d.id)]);
  const sections = all.filter((x) => used.has(x.id));
  const section = sections.find((x) => x.slug === s);
  const brands = await getDepartmentBrands(d.id, section?.id);
  const qs = section ? `?s=${section.slug}` : "";
  const dn = pick(d, "name", lang);

  return (
    <div className="mx-auto max-w-none px-4 pb-24 pt-10 sm:px-6 lg:px-10 2xl:px-16">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-6 sm:mb-10">
        <div>
          <p className="door-accent eyebrow rise mb-2.5" style={{ color: d.accent }}>{d.name_en.toUpperCase()}</p>
          <h1 className="rise font-display text-4xl font-semibold sm:text-5xl md:text-[56px]" style={{ animationDelay: ".1s" }}>{T("pickBrand")}</h1>
          <p className="rise mt-3 text-sand" style={{ animationDelay: ".2s" }}>{T("brandsIn")} {dn}</p>
        </div>
        <StepTracker step={2} dept={{ slug: d.slug, name: dn }} />
      </div>

      {sections.length > 0 && (
        <div className="rise no-scrollbar -mx-4 mb-10 flex gap-2.5 overflow-x-auto px-4 sm:mx-0 sm:flex-wrap sm:px-0" style={{ animationDelay: ".25s" }}>
          <Link href={`/shop/${d.slug}`} className={`${chip(!section)} shrink-0`}>{T("all")}</Link>
          {sections.map((x) => (
            <Link key={x.id} href={`/shop/${d.slug}?s=${x.slug}`} className={`${chip(section?.id === x.id)} shrink-0 whitespace-nowrap`}>{pick(x, "name", lang)}</Link>
          ))}
        </div>
      )}

      {brands.length === 0 ? (
        <div className="rise grid place-items-center rounded-[30px] border border-dashed border-line-2 px-6 py-24 text-center">
          <p className="font-display text-2xl">{T("soon")}</p>
          <p className="mt-3 max-w-md text-mute">{T("soonD")}</p>
          <Link href="/contact" className="btn-gold mt-7">{T("contactUs")}</Link>
        </div>
      ) : (
        <div className="fit-row" style={fitVars(brands.length)}>
          {brands.map((b, k) => (
            <Link
              key={b.id}
              href={`/shop/${d.slug}/${b.slug}${qs}`}
              className="@container fit-item card-lift group rise relative grid h-[170px] place-items-center overflow-hidden rounded-[28px] border border-line bg-coal text-center transition-all duration-500 hover:-translate-y-2 hover:border-gold/60 sm:h-[260px]"
              style={{ animationDelay: `${k * 80}ms` }}
            >
              {b.cover_url && <img src={b.cover_url} alt="" className="absolute inset-0 h-full w-full object-cover opacity-25 transition-all duration-700 group-hover:scale-105 group-hover:opacity-40" />}
              <span aria-hidden="true" className="orbit absolute -bottom-24 -start-16 h-56 w-56 rounded-full border border-dashed border-[var(--orbit)]" />
              <span aria-hidden="true" className="orbit-rev absolute -end-10 -top-10 h-32 w-32 rounded-full border border-[var(--orbit-2)]" />
              <span aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(201,169,110,.18),transparent_60%)] opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
              <span className="absolute end-6 top-5 text-[13px] text-mute">{b.count > 0 ? `${b.count} ${T("productsCount")}` : T("comingSoon")}</span>
              <div className="relative px-6">
                {b.logo_url ? (
                  <img src={b.logo_url} alt={b.name} className="mx-auto max-h-20 w-auto object-contain" />
                ) : (
                  <span className="block break-words font-serif text-[clamp(16px,11cqi,40px)] leading-tight tracking-[.1em] text-cream transition-colors group-hover:text-gold-2">{b.name}</span>
                )}
                <span className="mt-2 block text-sm text-mute">{pick(b, "description", lang, "description")}</span>
              </div>
              <span className="absolute bottom-5 text-sm text-gold opacity-0 transition-all duration-500 group-hover:opacity-100">{T("viewProducts")} <span aria-hidden="true" className="inline-block ltr:rotate-180">←</span></span>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
