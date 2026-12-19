/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { getBrands } from "@/lib/catalog";
import { pick } from "@/lib/i18n";
import { getT } from "@/lib/lang-server";

export const metadata = { title: "Brands" };
export const dynamic = "force-dynamic";

export default async function BrandsPage() {
  const [brands, { lang, T }] = await Promise.all([getBrands(), getT()]);
  return (
    <div className="mx-auto max-w-none px-5 pb-24 pt-10 md:px-10">
      <p className="eyebrow rise mb-2.5">OUR BRANDS</p>
      <h1 className="rise mb-12 font-display text-5xl font-semibold" style={{ animationDelay: ".1s" }}>{T("ourBrands")}</h1>
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
        {brands.map((b, k) => (
          <Link key={b.id} href={`/brands/${b.slug}`} className="group rise relative grid h-56 place-items-center overflow-hidden rounded-[28px] border border-line bg-coal text-center transition-all duration-500 hover:-translate-y-2 hover:border-gold/60" style={{ animationDelay: `${k * 70}ms` }}>
            {b.cover_url && <img src={b.cover_url} alt="" className="absolute inset-0 h-full w-full object-cover opacity-25 transition-opacity group-hover:opacity-40" />}
            <span aria-hidden="true" className="orbit absolute -bottom-24 -start-16 h-56 w-56 rounded-full border border-dashed border-[var(--orbit)]" />
            <div className="relative">
              {b.logo_url ? <img src={b.logo_url} alt={b.name} className="mx-auto max-h-20 w-auto" /> : <span className="font-serif text-4xl tracking-[.14em] group-hover:text-gold-2">{b.name}</span>}
              <span className="mt-2 block text-sm text-mute">{pick(b, "description", lang, "description")}</span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
