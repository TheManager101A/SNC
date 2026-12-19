import Link from "next/link";
import { notFound } from "next/navigation";
import { ProductCard } from "@/components/ProductCard";
import { getBrand, getBrandDepartments, getProducts } from "@/lib/catalog";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const b = await getBrand((await params).slug);
  return { title: b?.name ?? "ماركة" };
}

export default async function BrandPage({ params }: { params: Promise<{ slug: string }> }) {
  const b = await getBrand((await params).slug);
  if (!b) notFound();
  const [depts, products] = await Promise.all([getBrandDepartments(b.id), getProducts({ brandId: b.id })]);
  return (
    <div className="mx-auto max-w-[1360px] px-5 pb-24 pt-10 md:px-10">
      <p className="eyebrow rise mb-2.5">BRAND</p>
      <h1 className="rise font-serif text-6xl tracking-[.12em] text-gold" style={{ animationDelay: ".1s" }}>{b.name}</h1>
      {b.description && <p className="rise mt-4 max-w-xl text-lg text-sand" style={{ animationDelay: ".2s" }}>{b.description}</p>}
      {depts.length > 0 && (
        <div className="rise mt-7 flex flex-wrap gap-2" style={{ animationDelay: ".25s" }}>
          {depts.map((d) => <Link key={d.id} href={`/shop/${d.slug}/${b.slug}`} className="rounded-full border border-line-2 px-4 py-2 text-sm text-sand hover:border-gold/60">{d.name_ar}</Link>)}
        </div>
      )}
      <div className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {products.map((x, k) => <ProductCard key={x.id} p={x} index={k} />)}
      </div>
    </div>
  );
}
