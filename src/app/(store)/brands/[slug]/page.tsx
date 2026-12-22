import Link from "next/link";
import { notFound } from "next/navigation";
import { ProductCard } from "@/components/ProductCard";
import { getBrand, getBrandDepartments, getProductsPage } from "@/lib/catalog";
import { pick } from "@/lib/i18n";
import { getT } from "@/lib/lang-server";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const b = await getBrand((await params).slug);
  return { title: b?.name ?? "Brand" };
}

export default async function BrandPage({ params, searchParams }: { params: Promise<{ slug: string }>; searchParams: Promise<{ page?: string }> }) {
  const [{ slug }, sp, { lang, T }] = await Promise.all([params, searchParams, getT()]);
  const page = Math.max(1, Number(sp.page) || 1);
  const b = await getBrand(slug);
  if (!b) notFound();
  const [depts, { rows: products, total }] = await Promise.all([getBrandDepartments(b.id), getProductsPage({ brandId: b.id, limit: 48 * page })]);
  return (
    <div className="mx-auto max-w-none px-5 pb-24 pt-10 md:px-10">
      <p className="eyebrow rise mb-2.5">BRAND</p>
      <h1 className="rise break-words font-serif text-[clamp(40px,7vw,72px)] leading-tight tracking-[.12em] text-gold" style={{ animationDelay: ".1s" }}>{b.name}</h1>
      <p className="rise mt-4 max-w-xl text-lg text-sand" style={{ animationDelay: ".2s" }}>{[pick(b, "description", lang, "description"), total > 0 ? `${total} ${T("productsCount")}` : T("comingSoon")].filter(Boolean).join(" · ")}</p>
      {depts.length > 0 && (
        <div className="rise mt-7 flex flex-wrap gap-2" style={{ animationDelay: ".25s" }}>
          {depts.map((d) => <Link key={d.id} href={`/shop/${d.slug}/${b.slug}`} className="rounded-full border border-line-2 px-4 py-2 text-sm text-sand hover:border-gold/60">{pick(d, "name", lang)}</Link>)}
        </div>
      )}
      {total === 0 && (
        <div className="mt-12 grid place-items-center rounded-[30px] border border-dashed border-line-2 px-6 py-20 text-center">
          <p className="font-display text-2xl">{T("brandSoon")}</p>
          <p className="mt-3 max-w-md text-mute">{T("brandSoonD")}</p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Link href="/contact" className="btn-gold">{T("contactUs")}</Link>
            <Link href="/cart?mode=wholesale" className="btn-ghost">{T("proQcta")}</Link>
          </div>
        </div>
      )}
      <div className="mt-12 grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6">
        {products.map((x, k) => <ProductCard key={x.id} p={x} index={k} />)}
      </div>
      {products.length < total && (
        <div className="mt-12 text-center">
          <Link href={`/brands/${b.slug}?page=${page + 1}`} scroll={false} className="btn-ghost px-12">{T("loadMore")} <span className="text-mute">({products.length} / {total})</span></Link>
        </div>
      )}
    </div>
  );
}
