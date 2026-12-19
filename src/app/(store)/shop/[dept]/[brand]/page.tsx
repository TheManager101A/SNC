import Link from "next/link";
import { notFound } from "next/navigation";
import { ProductCard } from "@/components/ProductCard";
import { StepTracker } from "@/components/StepTracker";
import { getBrand, getDepartment, getProducts, getSections } from "@/lib/catalog";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ dept: string; brand: string }> }) {
  const p = await params;
  const [d, b] = await Promise.all([getDepartment(p.dept), getBrand(p.brand)]);
  return { title: b && d ? `${b.name} — ${d.name_ar}` : "المنتجات" };
}

const SORTS = [
  { k: "", t: "الأحدث" },
  { k: "price-asc", t: "السعر: من الأقل" },
  { k: "price-desc", t: "السعر: من الأعلى" },
];

export default async function BrandProductsPage({
  params,
  searchParams,
}: {
  params: Promise<{ dept: string; brand: string }>;
  searchParams: Promise<{ s?: string; sort?: string }>;
}) {
  const [p, sp] = await Promise.all([params, searchParams]);
  const [d, b] = await Promise.all([getDepartment(p.dept), getBrand(p.brand)]);
  if (!d || !b) notFound();
  const sections = await getSections(d.id);
  const section = sections.find((x) => x.slug === sp.s);
  const products = await getProducts({ departmentId: d.id, brandId: b.id, sectionId: section?.id, sort: sp.sort });
  const base = `/shop/${d.slug}/${b.slug}`;
  const link = (o: { s?: string; sort?: string }) => {
    const q = new URLSearchParams();
    const s = o.s ?? section?.slug;
    const sort = o.sort ?? sp.sort;
    if (s) q.set("s", s);
    if (sort) q.set("sort", sort);
    const str = q.toString();
    return str ? `${base}?${str}` : base;
  };

  return (
    <div className="mx-auto max-w-[1360px] px-5 pb-24 pt-10 md:px-10">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-6">
        <div>
          <p className="eyebrow rise mb-2.5">{d.name_en.toUpperCase()}</p>
          <h1 className="rise font-display text-5xl font-semibold md:text-[56px]" style={{ animationDelay: ".1s" }}>
            منتجات <span className="font-serif tracking-[.1em] text-gold">{b.name}</span>
          </h1>
          <p className="rise mt-3 text-sand" style={{ animationDelay: ".2s" }}>{products.length} منتج في قسم {d.name_ar}</p>
        </div>
        <StepTracker step={3} dept={{ slug: d.slug, name: d.name_ar }} brand={{ slug: b.slug, name: b.name }} />
      </div>

      <div className="rise mb-10 flex flex-wrap items-center justify-between gap-4" style={{ animationDelay: ".25s" }}>
        <div className="flex flex-wrap gap-2">
          {sections.length > 0 && (
            <>
              <Link href={link({ s: "" })} className={`flex h-10 items-center rounded-full border px-4 text-sm ${!section ? "border-gold bg-gold text-ink" : "border-line-2 text-sand hover:border-gold/60"}`}>الكل</Link>
              {sections.map((x) => (
                <Link key={x.id} href={link({ s: x.slug })} className={`flex h-10 items-center rounded-full border px-4 text-sm ${section?.id === x.id ? "border-gold bg-gold text-ink" : "border-line-2 text-sand hover:border-gold/60"}`}>{x.name_ar}</Link>
              ))}
            </>
          )}
        </div>
        <div className="flex items-center gap-1 rounded-full border border-line-2 p-1 text-sm">
          {SORTS.map((x) => (
            <Link key={x.k} href={link({ sort: x.k })} className={`rounded-full px-4 py-2 ${(sp.sort ?? "") === x.k ? "bg-cream text-ink" : "text-sand hover:text-cream"}`}>{x.t}</Link>
          ))}
        </div>
      </div>

      {products.length === 0 ? (
        <div className="grid place-items-center rounded-[30px] border border-dashed border-line-2 px-6 py-24 text-center text-mute">لا توجد منتجات هنا حالياً.</div>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {products.map((x, k) => (
            <ProductCard key={x.id} p={x} index={k} />
          ))}
        </div>
      )}
    </div>
  );
}
