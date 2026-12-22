import Link from "next/link";
import { notFound } from "next/navigation";
import { ProductCard } from "@/components/ProductCard";
import { StepTracker } from "@/components/StepTracker";
import { getBrand, getDepartment, getProductsPage, getSections, getUsedSections } from "@/lib/catalog";
import { pick } from "@/lib/i18n";
import { getT } from "@/lib/lang-server";

export const dynamic = "force-dynamic";
const PER = 48;

export async function generateMetadata({ params }: { params: Promise<{ dept: string; brand: string }> }) {
  const p = await params;
  const [d, b] = await Promise.all([getDepartment(p.dept), getBrand(p.brand)]);
  return { title: b && d ? `${b.name} — ${d.name_en}` : "Products" };
}

const chip = (on: boolean) => `flex h-10 shrink-0 items-center whitespace-nowrap rounded-full border px-4 text-sm ${on ? "border-gold bg-gold text-ink" : "border-line-2 text-sand hover:border-gold/60"}`;

export default async function BrandProductsPage({
  params,
  searchParams,
}: {
  params: Promise<{ dept: string; brand: string }>;
  searchParams: Promise<{ s?: string; sort?: string; page?: string }>;
}) {
  const [p, sp, { lang, T }] = await Promise.all([params, searchParams, getT()]);
  const [d, b] = await Promise.all([getDepartment(p.dept), getBrand(p.brand)]);
  if (!d || !b) notFound();
  const [all, used] = await Promise.all([getSections(d.id), getUsedSections(d.id, b.id)]);
  const sections = all.filter((x) => used.has(x.id));
  const section = sections.find((x) => x.slug === sp.s);
  const page = Math.max(1, Number(sp.page) || 1);
  const { rows: products, total } = await getProductsPage({ departmentId: d.id, brandId: b.id, sectionId: section?.id, sort: sp.sort, limit: PER * page });
  const base = `/shop/${d.slug}/${b.slug}`;
  const link = (o: { s?: string; sort?: string; page?: number }) => {
    const q = new URLSearchParams();
    const s = o.s ?? section?.slug;
    const sort = o.sort ?? sp.sort;
    if (s) q.set("s", s);
    if (sort) q.set("sort", sort);
    if (o.page && o.page > 1) q.set("page", String(o.page));
    const str = q.toString();
    return str ? `${base}?${str}` : base;
  };
  const dn = pick(d, "name", lang);
  const SORTS = [
    { k: "", t: T("sortNew") },
    { k: "price-asc", t: T("sortAsc") },
    { k: "price-desc", t: T("sortDesc") },
  ];

  return (
    <div className="mx-auto max-w-none px-4 pb-24 pt-10 sm:px-6 lg:px-10 2xl:px-16">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-6">
        <div>
          <p className="eyebrow rise mb-2.5">{d.name_en.toUpperCase()}</p>
          <h1 className="rise font-display text-4xl font-semibold sm:text-5xl md:text-[56px]" style={{ animationDelay: ".1s" }}>
            {T("productsOf")} <span className="font-serif tracking-[.1em] text-gold">{b.name}</span>
          </h1>
          <p className="rise mt-3 text-sand" style={{ animationDelay: ".2s" }}>{total} {T("productsCount")} {T("inDept")} {dn}</p>
        </div>
        <StepTracker step={3} dept={{ slug: d.slug, name: dn }} brand={{ slug: b.slug, name: b.name }} />
      </div>

      <div className="rise mb-8 flex flex-wrap items-center justify-between gap-4 sm:mb-10" style={{ animationDelay: ".25s" }}>
        {sections.length > 0 ? (
          <div className="no-scrollbar -mx-4 flex max-w-[100vw] gap-2 overflow-x-auto px-4 sm:mx-0 sm:flex-wrap sm:px-0">
            <Link href={link({ s: "" })} className={chip(!section)}>{T("all")}</Link>
            {sections.map((x) => <Link key={x.id} href={link({ s: x.slug })} className={chip(section?.id === x.id)}>{pick(x, "name", lang)}</Link>)}
          </div>
        ) : <span />}
        <div className="flex items-center gap-1 rounded-full border border-line-2 p-1 text-xs sm:text-sm">
          {SORTS.map((x) => (
            <Link key={x.k} href={link({ sort: x.k })} className={`rounded-full px-3 py-2 sm:px-4 ${(sp.sort ?? "") === x.k ? "bg-cream text-ink" : "text-sand hover:text-cream"}`}>{x.t}</Link>
          ))}
        </div>
      </div>

      {products.length === 0 ? (
        section ? (
          <div className="grid place-items-center rounded-[30px] border border-dashed border-line-2 px-6 py-24 text-center text-mute">{T("nothingHere")}</div>
        ) : (
          <div className="grid place-items-center rounded-[30px] border border-dashed border-line-2 px-6 py-24 text-center">
            <p className="font-display text-2xl">{T("brandSoon")}</p>
            <p className="mt-3 max-w-md text-mute">{T("brandSoonD")}</p>
            <div className="mt-7 flex flex-wrap justify-center gap-3">
              <Link href="/contact" className="btn-gold">{T("contactUs")}</Link>
              <Link href="/cart?mode=wholesale" className="btn-ghost">{T("proQcta")}</Link>
            </div>
          </div>
        )
      ) : (
        <>
          <div className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6">
            {products.map((x, k) => <ProductCard key={x.id} p={x} index={k} />)}
          </div>
          {products.length < total && (
            <div className="mt-12 text-center">
              <Link href={link({ page: page + 1 })} scroll={false} className="btn-ghost px-12">{T("loadMore")} <span className="text-mute">({products.length} / {total})</span></Link>
            </div>
          )}
        </>
      )}
    </div>
  );
}
