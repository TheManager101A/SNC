/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { getBrands, getDepartmentBrands, getDepartments, type Brand } from "@/lib/catalog";
import { pick, type Lang } from "@/lib/i18n";
import { getT } from "@/lib/lang-server";

export const metadata = { title: "Brands" };
export const dynamic = "force-dynamic";

function BrandTile({ b, k, lang, href, count }: { b: Brand; k: number; lang: Lang; href: string; count?: number }) {
  return (
    <Link href={href} className="card-lift group rise relative grid h-48 place-items-center overflow-hidden rounded-[28px] border border-line bg-coal text-center transition-all duration-500 hover:-translate-y-2 hover:border-gold/60 sm:h-56" style={{ animationDelay: `${Math.min(k, 12) * 60}ms` }}>
      {b.cover_url && <img src={b.cover_url} alt="" className="absolute inset-0 h-full w-full object-cover opacity-25 transition-opacity group-hover:opacity-40" />}
      <span aria-hidden="true" className="orbit absolute -bottom-24 -start-16 h-56 w-56 rounded-full border border-dashed border-[var(--orbit)]" />
      <div className="relative px-5">
        {b.logo_url ? <img src={b.logo_url} alt={b.name} className="mx-auto max-h-20 w-auto" /> : <span className="block break-words font-serif text-[clamp(24px,2.6vw,36px)] leading-tight tracking-[.12em] group-hover:text-gold-2">{b.name}</span>}
        <span className="mt-2 block text-sm text-mute">{pick(b, "description", lang, "description") || (lang === "ar" ? b.name_ar : "")}</span>
      </div>
      {count === 0 && <span className="absolute end-5 top-4 text-xs text-mute">{lang === "ar" ? "قريباً" : lang === "he" ? "בקרוב" : lang === "ru" ? "Скоро" : "Soon"}</span>}
    </Link>
  );
}

export default async function BrandsPage() {
  const [brands, depts, { lang, T }] = await Promise.all([getBrands(), getDepartments(), getT()]);
  const groups = (await Promise.all(depts.map(async (d) => ({ d, list: await getDepartmentBrands(d.id) })))).filter((g) => g.list.length > 0);
  const placed = new Set(groups.flatMap((g) => g.list.map((b) => b.id)));
  const rest = brands.filter((b) => !placed.has(b.id));
  return (
    <div className="mx-auto max-w-none px-4 pb-24 pt-10 sm:px-6 lg:px-10 2xl:px-16">
      <p className="eyebrow rise mb-2.5">OUR BRANDS</p>
      <h1 className="rise mb-8 font-display text-5xl font-semibold" style={{ animationDelay: ".1s" }}>{T("ourBrands")}</h1>
      <nav className="rise no-scrollbar -mx-4 mb-12 flex gap-2.5 overflow-x-auto px-4 sm:mx-0 sm:flex-wrap sm:px-0" style={{ animationDelay: ".2s" }}>
        {groups.map(({ d, list }) => (
          <a key={d.id} href={`#${d.slug}`} className="flex h-10 shrink-0 items-center gap-2 whitespace-nowrap rounded-full border border-line-2 px-4 text-sm text-sand transition-colors hover:border-gold/60 sm:h-11 sm:px-5">
            {pick(d, "name", lang)} <span className="text-mute">{list.length}</span>
          </a>
        ))}
      </nav>
      <div className="grid gap-16">
        {groups.map(({ d, list }) => (
          <section key={d.id} id={d.slug} className="scroll-mt-28">
            <div className="mb-6 flex items-end justify-between gap-4 border-b border-line pb-4">
              <div>
                <p className="door-accent eyebrow mb-1.5" style={{ color: d.accent }}>{d.name_en.toUpperCase()}</p>
                <h2 className="font-display text-3xl font-semibold sm:text-4xl">{pick(d, "name", lang)}</h2>
              </div>
              <Link href={`/shop/${d.slug}`} className="shrink-0 text-sm text-gold hover:text-gold-2">{T("viewProducts")} <span aria-hidden="true" className="inline-block ltr:rotate-180">←</span></Link>
            </div>
            <div className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 lg:grid-cols-4 2xl:grid-cols-6">
              {list.map((b, k) => <BrandTile key={b.id} b={b} k={k} lang={lang} href={`/shop/${d.slug}/${b.slug}`} count={b.count} />)}
            </div>
          </section>
        ))}
        {rest.length > 0 && (
          <section>
            <div className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 lg:grid-cols-4 2xl:grid-cols-6">
              {rest.map((b, k) => <BrandTile key={b.id} b={b} k={k} lang={lang} href={`/brands/${b.slug}`} />)}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
