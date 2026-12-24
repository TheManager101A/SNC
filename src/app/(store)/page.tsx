import Link from "next/link";
import { DeptArt } from "@/components/DeptArt";
import { DeptPhoto } from "@/components/DeptPhoto";
import { Hero, type Slide, type StageItem } from "@/components/Hero";
import { ProductCard } from "@/components/ProductCard";
import { SectionHead } from "@/components/SectionHead";
import { getBanners, getBrands, getDepartments, getProductCount, getPrograms, getProducts, getSettings, getStageProducts } from "@/lib/catalog";
import { pick, type TKey } from "@/lib/i18n";
import { getT } from "@/lib/lang-server";

export const dynamic = "force-dynamic";

const BOXES: { href: string; t: TKey; d: TKey; i: React.ReactNode; gold?: boolean }[] = [
  { href: "/training", t: "boxTraining", d: "boxTrainingD", i: <><path d="M2 9l10-5 10 5-10 5z" /><path d="M6 11v5c3 2 9 2 12 0v-5" /></> },
  { href: "/services", t: "boxFree", d: "boxFreeD", i: <><path d="M14 7l3-3 3 3-3 3M17 4v6" /><path d="M4 20l9-9" /><circle cx="6" cy="18" r="2" /></> },
  { href: "/about", t: "boxAbout", d: "boxAboutD", i: <path d="M12 2l2.4 6.9H22l-6 4.4 2.3 7L12 16l-6.3 4.3 2.3-7-6-4.4h7.6z" /> },
  { href: "/contact", t: "boxContact", d: "boxContactD", i: <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" /> },
  { href: "/offers", t: "boxOffers", d: "boxOffersD", i: <><rect x="3" y="7" width="18" height="12" rx="2" /><path d="M3 11h18M8 7V5h8v2" /></>, gold: true },
];

const BG = ["var(--door-1)", "var(--door-2)", "var(--door-3)", "var(--door-4)", "var(--door-5)", "var(--door-6)", "var(--door-7)"];

export default async function Home() {
  const [{ lang, T }, banners, depts, brands, featured, count, settings, programs] = await Promise.all([getT(), getBanners(), getDepartments(), getBrands(), getProducts({ featured: true, limit: 12 }), getProductCount(), getSettings(), getPrograms()]);
  const news = programs.filter((p) => p.announce);
  const stageIds = [1, 2, 3].map((n) => settings[`hero_p${n}_product`] || "");
  const stageProducts = await getStageProducts(stageIds.filter(Boolean));
  const stage: StageItem[] = [1, 2, 3].map((n, k) => {
    const p = stageProducts.find((x) => x.id === stageIds[k]);
    const image = settings[`hero_p${n}_image`] || p?.image_url || "";
    if (!image) return null;
    return { image, href: p ? `/p/${p.slug}` : null, name: p ? pick(p, "name", lang) : "Star Nation" };
  });
  const products = featured.length ? featured : await getProducts({ limit: 12 });
  const defaults: Slide[] = [
    { kicker: T("h1Kicker"), title: T("h1Title"), accent: T("h1Accent"), subtitle: T("h1Sub"), link: "/shop", cta: T("shopNow") },
    { kicker: T("h2Kicker"), title: T("h2Title"), accent: T("h2Accent"), subtitle: T("h2Sub"), link: "/cart?mode=wholesale", cta: T("askQuote") },
    { kicker: T("h3Kicker"), title: T("h3Title"), accent: T("h3Accent"), subtitle: T("h3Sub"), link: "/services", cta: T("discoverServices") },
  ];
  const slides: Slide[] = banners.length
    ? banners.map((b) => ({ kicker: b.kicker ?? "STAR NATION", title: pick(b, "title", lang, "title"), accent: pick(b, "accent", lang, "accent") || undefined, subtitle: pick(b, "subtitle", lang, "subtitle"), image: b.image_url, link: b.link || "/shop", cta: pick(b, "cta", lang, "cta") || T("shopNow") }))
    : defaults;
  const marquee = brands.length ? brands : [];
  // Enough copies to fill wide screens; even count so the loop is seamless. ~5s per brand keeps a calm pace.
  const reps = Math.max(2, Math.ceil(12 / Math.max(1, marquee.length)) * 2);

  return (
    <>
      <Hero slides={slides} stage={stage} stats={[{ n: String(count), t: T("statProducts") }, { n: String(depts.length), t: T("statDepts") }, { n: "B2B", t: T("statB2B") }, { n: "100%", t: T("statOrig") }]} />

      {news.length > 0 && (
        <section className="mx-auto max-w-none px-4 pt-6 sm:px-6 lg:px-10 2xl:px-16" aria-label={lang === "ar" ? "إعلانات" : "Announcements"}>
          <div className="grid gap-3">
            {news.map((p) => (
              <Link key={p.id} href={p.kind === "course" ? "/training" : "/services"} className="reveal group flex flex-wrap items-center gap-4 overflow-hidden rounded-[24px] border border-gold/40 bg-[linear-gradient(110deg,color-mix(in_srgb,var(--color-gold)_16%,var(--color-coal)),var(--color-coal)_70%)] p-4 pe-6 transition-colors hover:border-gold sm:flex-nowrap">
                <span className="sale-badge shrink-0 rounded-full bg-gold px-4 py-1.5 text-sm font-bold text-ink">
                  {({ ar: p.kind === "course" ? "دورة جديدة" : "خدمة جديدة", en: p.kind === "course" ? "New course" : "New service", ru: p.kind === "course" ? "Новый курс" : "Новая услуга", he: p.kind === "course" ? "קורס חדש" : "שירות חדש" })[lang]}
                </span>
                <span className="min-w-0 flex-1">
                  <b className="font-display text-xl">{pick(p, "title", lang, "title")}</b>
                  {p.date_label && <span className="ms-3 text-sm text-sand">{p.date_label}</span>}
                </span>
                <span aria-hidden="true" className="text-gold transition-transform duration-500 ltr:rotate-180 rtl:group-hover:-translate-x-2 ltr:group-hover:translate-x-2">←</span>
              </Link>
            ))}
          </div>
        </section>
      )}

      <section className="mx-auto max-w-none px-4 pb-24 pt-10 sm:px-6 lg:px-10 2xl:px-16">
        <SectionHead eyebrow={T("secDept")} title={T("secDeptTitle")} side={T("secDeptSide")} />
        <div className="dept-row reveal grid grid-cols-2 gap-3 sm:gap-3.5 md:grid-cols-4 xl:flex xl:h-[460px] 2xl:h-[540px]">
          {depts.map((d, k) => (
            <Link
              key={d.id}
              href={`/shop/${d.slug}`}
              className="dept-door group relative flex h-[240px] min-w-0 flex-col justify-end overflow-hidden rounded-[24px] border border-transparent p-5 card-lift hover:border-[var(--orbit)] sm:h-[300px] sm:rounded-[28px] sm:p-7 xl:h-auto xl:flex-1"
              style={{ background: BG[k % BG.length] }}
            >
              <DeptPhoto src={d.image_url} />
              <span className="door-accent absolute start-5 top-5 max-w-[calc(100%-4.5rem)] truncate font-serif text-xs tracking-[.2em] sm:start-7 sm:top-6 sm:text-[15px]" style={{ color: d.accent }}>{d.name_en.toUpperCase()}</span>
              <span className="absolute end-5 top-5 font-serif text-lg text-mute sm:end-7 sm:top-6">0{k + 1}</span>
              <h3 className="relative font-display text-lg font-semibold sm:text-2xl">{pick(d, "name", lang)}</h3>
              <p className="relative mt-1.5 line-clamp-2 text-xs text-sand sm:text-sm">{pick(d, "tagline", lang, "tagline")}</p>
              <span className="relative mt-4 hidden w-fit items-center gap-2 rounded-full border border-gold/40 px-4 py-1.5 text-sm text-gold opacity-0 transition-all duration-500 group-hover:opacity-100 sm:inline-flex">
                {T("browseBrands")} <span aria-hidden="true" className="inline-block ltr:rotate-180">←</span>
              </span>
            </Link>
          ))}
          <Link data-theme="dark" href="/services" className="dept-door group relative flex h-[240px] min-w-0 flex-col justify-end overflow-hidden rounded-[24px] bg-gold p-5 text-ink sm:h-[300px] sm:rounded-[28px] sm:p-7 xl:h-auto xl:flex-1">
            <span className="absolute start-5 top-5 font-serif text-xs tracking-[.2em] sm:start-7 sm:top-6 sm:text-[15px]">SERVICES</span>
            <DeptArt slug="services" />
            <h3 className="relative font-display text-lg font-semibold sm:text-2xl">{T("services")}</h3>
            <p className="relative mt-1.5 text-xs text-[#3A2E25] sm:text-sm">{T("servicesCard")}</p>
          </Link>
        </div>
      </section>

      {marquee.length > 0 && (
        <section className="overflow-hidden border-y border-[var(--line-soft)] py-8 sm:py-9" aria-label={T("brands")}>
          <div className="marq marq-brands flex w-max gap-16 whitespace-nowrap px-10 font-serif text-3xl tracking-[.12em] text-taupe sm:gap-[90px] sm:text-[40px]" style={{ animationDuration: `${(reps / 2) * marquee.length * 5}s` }}>
            {Array.from({ length: reps }).flatMap((_, r) =>
              marquee.map((b) => (
                <span key={`${r}-${b.id}`} className="flex items-center gap-16 sm:gap-[90px]">
                  <Link href={`/brands/${b.slug}`} className="transition-colors hover:text-gold-2">{b.name}</Link>
                  <span className="text-gold">✦</span>
                </span>
              )),
            )}
          </div>
        </section>
      )}

      {products.length > 0 && (
        <section className="mx-auto max-w-none px-4 py-20 sm:px-6 sm:py-24 lg:px-10 2xl:px-16">
          <SectionHead eyebrow={T("secBest")} title={T("secBestTitle")} more={{ href: "/shop", t: T("viewAll") }} />
          <div className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6">
            {products.map((p, k) => (
              <ProductCard key={p.id} p={p} index={k} />
            ))}
          </div>
        </section>
      )}

      <section className="mx-auto max-w-none px-4 pb-24 sm:px-6 lg:px-10 2xl:px-16">
        <div data-theme="dark" className="reveal relative grid items-center gap-10 overflow-hidden rounded-[28px] bg-[linear-gradient(120deg,#C9A96E,#E6CFA0_55%,#B08F57)] p-7 text-ink sm:rounded-[36px] md:p-16 lg:grid-cols-[1fr_1.3fr]">
          <div aria-hidden="true" className="orbit absolute -end-24 -top-24 h-80 w-80 rounded-full border border-dashed border-ink/20" />
          <div className="relative">
            <p className="mb-3 font-serif text-[15px] tracking-[.32em]">{T("proKicker")}</p>
            <h2 className="font-display text-3xl font-bold leading-tight sm:text-4xl md:text-[46px]">{T("proTitle1")}<br />{T("proTitle2")}</h2>
            <Link href="/cart?mode=wholesale" className="mt-8 inline-flex h-14 items-center rounded-full bg-ink px-8 font-bold text-cream transition-transform hover:-translate-y-0.5">
              {T("proCta")}
            </Link>
          </div>
          <div className="relative grid gap-4 sm:grid-cols-3">
            {([["01", "pro1", "pro1d"], ["02", "pro2", "pro2d"], ["03", "pro3", "pro3d"]] as const).map(([n, t, d], k) => (
              <div key={n} className={`rounded-[22px] p-6 ${k === 2 ? "bg-ink text-cream" : "border border-ink/20 bg-ink/[.06]"}`}>
                <div className={`font-serif text-[44px] ${k === 2 ? "text-gold" : ""}`}>{n}</div>
                <h3 className="mb-1.5 mt-2 text-lg font-bold">{T(t)}</h3>
                <p className={`text-sm leading-7 ${k === 2 ? "text-sand" : "text-[#3A2E25]"}`}>{T(d)}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-none px-4 pb-24 sm:px-6 lg:px-10 2xl:px-16">
        <SectionHead eyebrow={T("secMore")} title={T("secMoreTitle")} />
        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-5">
          {BOXES.map((b, k) => (
            <Link
              key={b.href}
              href={b.href}
              data-theme={b.gold ? "dark" : undefined}
              className={`reveal shine group flex min-h-[190px] flex-col justify-between rounded-3xl border p-5 transition-all duration-500 hover:-translate-y-1.5 sm:min-h-[220px] sm:p-7 ${b.gold ? "col-span-2 border-gold bg-gold text-ink lg:col-span-1" : "border-line hover:border-gold/50"}`}
              style={{ transitionDelay: `${k * 60}ms` }}
            >
              <svg aria-hidden="true" width="36" height="36" viewBox="0 0 24 24" fill="none" stroke={b.gold ? "#0E0C0B" : "#C9A96E"} strokeWidth="1.3" className="transition-transform duration-500 group-hover:scale-110">{b.i}</svg>
              <div>
                <h3 className="mb-1.5 font-display text-lg sm:text-[22px]">{T(b.t)}</h3>
                <p className={`text-xs leading-6 sm:text-sm sm:leading-7 ${b.gold ? "text-[#3A2E25]" : "text-mute"}`}>{T(b.d)}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </>
  );
}
