import Link from "next/link";
import type { Metadata } from "next";
import { DeptPhoto } from "@/components/DeptPhoto";
import { StepTracker } from "@/components/StepTracker";
import { getDepartments } from "@/lib/catalog";
import { pick } from "@/lib/i18n";
import { getT } from "@/lib/lang-server";

export const metadata: Metadata = { title: "Shop" };
export const dynamic = "force-dynamic";

const BG = ["var(--door-1)", "var(--door-2)", "var(--door-3)", "var(--door-4)", "var(--door-5)", "var(--door-6)", "var(--door-7)"];

export default async function ShopPage() {
  const [depts, { lang, T }] = await Promise.all([getDepartments(), getT()]);
  return (
    <div className="mx-auto max-w-none px-5 pb-24 pt-10 md:px-10">
      <div className="mb-10 flex flex-wrap items-end justify-between gap-6">
        <div>
          <p className="eyebrow rise mb-2.5">{T("theShop")}</p>
          <h1 className="rise font-display text-5xl font-semibold md:text-[56px]" style={{ animationDelay: ".1s" }}>{T("pickDept")}</h1>
        </div>
        <StepTracker step={1} />
      </div>
      <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
        {depts.map((d, k) => (
          <Link
            key={d.id}
            href={`/shop/${d.slug}`}
            className={`${depts.length % 2 === 1 && k === 0 ? "col-span-2 " : ""}card-lift group rise relative flex h-[250px] flex-col justify-end overflow-hidden rounded-[24px] border border-line p-5 sm:h-[340px] sm:rounded-[30px] sm:p-8 transition-all duration-500 hover:-translate-y-2 hover:border-gold/50`}
            style={{ background: BG[k % BG.length], animationDelay: `${k * 80}ms` }}
          >
            <DeptPhoto src={d.image_url} />
            <span aria-hidden="true" className="orbit absolute -end-20 -top-20 h-64 w-64 rounded-full border border-dashed border-[var(--orbit)] opacity-60" />
            <span className="door-accent absolute start-5 top-5 max-w-[calc(100%-5rem)] truncate font-serif text-xs tracking-[.22em] sm:start-8 sm:top-7 sm:text-base" style={{ color: d.accent }}>{d.name_en.toUpperCase()}</span>
            <span className="absolute end-5 top-5 font-serif text-xl text-taupe sm:end-8 sm:top-7 sm:text-2xl">0{k + 1}</span>
            <h2 className="relative font-display text-xl font-semibold sm:text-3xl">{pick(d, "name", lang)}</h2>
            <p className="relative mt-2 line-clamp-2 text-xs text-sand sm:text-base">{pick(d, "tagline", lang, "tagline")}</p>
            <span className="relative mt-3 flex items-center gap-2 text-sm text-gold sm:mt-5 sm:text-base">
              {T("pickBrand")}
              <span aria-hidden="true" className="inline-block transition-transform duration-500 ltr:rotate-180 rtl:group-hover:-translate-x-2 ltr:group-hover:translate-x-2">←</span>
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}
