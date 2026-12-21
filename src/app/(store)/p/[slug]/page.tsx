/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { notFound } from "next/navigation";
import { AddToCart } from "@/components/AddToCart";
import { Monogram } from "@/components/Monogram";
import { ProductCard } from "@/components/ProductCard";
import { ProductVisual } from "@/components/ProductVisual";
import { getProduct, getProducts } from "@/lib/catalog";
import { money } from "@/lib/format";
import { pick } from "@/lib/i18n";
import { getT } from "@/lib/lang-server";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const p = await getProduct((await params).slug);
  return { title: p?.name_en ?? p?.name_ar ?? "Product", description: (p?.description_en ?? p?.description ?? "").slice(0, 160) || undefined };
}

export default async function ProductPage({ params, searchParams }: { params: Promise<{ slug: string }>; searchParams: Promise<{ img?: string }> }) {
  const [{ slug }, { img }, { lang, T }] = await Promise.all([params, searchParams, getT()]);
  const p = await getProduct(slug);
  if (!p) notFound();
  const name = pick(p, "name", lang);
  const desc = pick(p, "description", lang, "description");
  const deptName = p.department ? pick(p.department, "name", lang) : "";
  const gallery = [p.image_url, ...(p.images ?? [])].filter((x): x is string => !!x);
  const shown = gallery[Number(img ?? 0)] ?? gallery[0] ?? null;
  const related = (await getProducts({ brandId: p.brand_id ?? undefined, departmentId: p.department_id ?? undefined, limit: 7 })).filter((x) => x.id !== p.id).slice(0, 6);

  return (
    <div className="mx-auto max-w-none px-5 pb-24 pt-8 md:px-10">
      <nav aria-label="breadcrumb" className="mb-8 flex flex-wrap gap-2 text-sm text-mute">
        <Link href="/shop" className="hover:text-gold">{T("shop")}</Link>
        {p.department && (<><span>/</span><Link href={`/shop/${p.department.slug}`} className="hover:text-gold">{deptName}</Link></>)}
        {p.department && p.brand && (<><span>/</span><Link href={`/shop/${p.department.slug}/${p.brand.slug}`} className="hover:text-gold">{p.brand.name}</Link></>)}
      </nav>
      <div className="grid gap-10 lg:grid-cols-2 lg:gap-16 2xl:grid-cols-[1fr_1.1fr]">
        <div>
          <div className="group rise relative grid aspect-square place-items-center overflow-hidden rounded-[34px] border border-line bg-[radial-gradient(circle_at_50%_60%,var(--stage1),var(--color-coal)_72%)]">
            <span aria-hidden="true" className="orbit absolute h-[85%] w-[85%] rounded-full border border-dashed border-[var(--orbit)]" />
            <span aria-hidden="true" className="orbit-rev absolute h-[65%] w-[65%] rounded-full border border-[var(--orbit-2)]" />
            {!shown && <Monogram className="absolute w-40 opacity-[.07]" label="" />}
            <ProductVisual name={name} image={shown} seed={p.id} label={p.name_en?.split(" ")[0] || p.brand?.name} scale={1.8} />
            {p.tag && <span className="absolute start-6 top-6 rounded-full bg-gold px-4 py-1.5 text-sm font-bold text-ink">{p.tag}</span>}
          </div>
          {gallery.length > 1 && (
            <div className="mt-4 flex gap-3">
              {gallery.map((g, k) => (
                <Link key={g + k} href={`?img=${k}`} scroll={false} className={`h-20 w-20 overflow-hidden rounded-2xl border bg-coal ${g === shown ? "border-gold" : "border-line"}`}>
                  <img src={g} alt="" className="h-full w-full object-contain p-1.5" />
                </Link>
              ))}
            </div>
          )}
        </div>
        <div className="lg:pt-6">
          {p.brand && <Link href={`/brands/${p.brand.slug}`} className="rise font-serif text-lg tracking-[.25em] text-gold">{p.brand.name}</Link>}
          <h1 className="rise mt-3 font-display text-4xl font-semibold leading-tight md:text-5xl" style={{ animationDelay: ".1s" }} dir="auto">{name}</h1>
          {p.name_en && p.name_en !== name && <p className="rise mt-2 font-serif text-xl text-mute" dir="ltr" style={{ animationDelay: ".15s" }}>{p.name_en}</p>}
          <div className="rise mt-7 flex items-baseline gap-4" style={{ animationDelay: ".2s" }}>
            <span className="font-serif text-5xl text-gold">{money(p.price)}</span>
            {(() => { const pct = Number(p.discount_pct ?? 0); const was = pct > 0 ? Number(p.base_price) : Number(p.compare_price ?? 0); return was > Number(p.price) ? <><span className="text-xl text-mute line-through">{money(was)}</span>{pct > 0 && <span className="sale-badge self-center rounded-full bg-[#b3413d] px-3 py-1 text-sm font-bold text-white" dir="ltr">-{pct}%</span>}</> : null; })()}
          </div>
          <div className="rise mt-6 flex flex-wrap gap-2 text-sm" style={{ animationDelay: ".25s" }}>
            {p.size_label && <span className="rounded-full border border-line-2 px-4 py-2 text-sand">{T("size")}: {p.size_label}</span>}
            <span className={`rounded-full border px-4 py-2 ${p.stock > 0 ? "border-gold/40 text-gold-2" : "border-line-2 text-mute"}`}>{p.stock > 0 ? T("inStock") : T("outOfStock")}</span>
          </div>
          {desc && <p className="rise mt-7 max-h-[22rem] overflow-y-auto whitespace-pre-line leading-8 text-sand" dir="auto" style={{ animationDelay: ".3s" }}>{desc}</p>}
          <div className="rise mt-9" style={{ animationDelay: ".35s" }}>
            <AddToCart p={{ id: p.id, slug: p.slug, name, brand: p.brand?.name ?? null, size: p.size_label, price: Number(p.price), image: p.image_url, stock: p.stock }} />
          </div>
          <div className="rise mt-8 rounded-3xl border border-line bg-coal p-6" style={{ animationDelay: ".4s" }}>
            <p className="font-display text-lg">{T("proQ")}</p>
            <p className="mt-1.5 text-sm leading-7 text-mute">{T("proQd")}</p>
            <Link href="/cart?mode=wholesale" className="mt-4 inline-block text-gold hover:text-gold-2">{T("proQcta")} <span aria-hidden="true" className="inline-block ltr:rotate-180">←</span></Link>
          </div>
        </div>
      </div>
      {related.length > 0 && (
        <section className="mt-24">
          <h2 className="reveal mb-8 font-display text-3xl">{T("sameBrand")}</h2>
          <div className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6">
            {related.map((x, k) => <ProductCard key={x.id} p={x} index={k} />)}
          </div>
        </section>
      )}
    </div>
  );
}
