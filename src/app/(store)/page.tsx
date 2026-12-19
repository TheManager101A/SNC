import Link from "next/link";
import { DeptArt } from "@/components/DeptArt";
import { Hero, type Slide } from "@/components/Hero";
import { ProductCard } from "@/components/ProductCard";
import { SectionHead } from "@/components/SectionHead";
import { getBanners, getBrands, getDepartments, getProducts } from "@/lib/catalog";

export const dynamic = "force-dynamic";

const DEFAULT_SLIDES: Slide[] = [
  {
    kicker: "STAR NATION · COSMETICS",
    title: "جمالٌ احترافي",
    accent: "بمعايير الصالونات",
    subtitle: "عناية بالبشرة والشعر والأظافر، أجهزة تجميل ومستلزمات صالونات من أهم الماركات العالمية — للأفراد بأسعار المتجر، وللتجّار بعروض أسعار جملة خاصة.",
    link: "/shop",
    cta: "تسوّق الآن",
  },
  {
    kicker: "FOR PROFESSIONALS",
    title: "سلّتك بسعر الجملة",
    accent: "خلال ساعات",
    subtitle: "عبّئ السلة كأي متجر، أرسلها كطلب عرض سعر، والإدارة ترجع لك أسعار الجملة لتعتمدها بضغطة.",
    link: "/cart?mode=wholesale",
    cta: "اطلب عرض سعر",
  },
  {
    kicker: "TRAINING & SERVICES",
    title: "أكثر من متجر",
    accent: "تدريب وصيانة وتجهيز",
    subtitle: "دورات عملية على الأجهزة والمنتجات، صيانة وتجديد معدات، وتجهيز صالونات من الخطوة الأولى.",
    link: "/services",
    cta: "اكتشف الخدمات",
  },
];

const BOXES = [
  { href: "/training", t: "التدريب", d: "دورات عملية على الأجهزة والمنتجات.", i: <><path d="M2 9l10-5 10 5-10 5z" /><path d="M6 11v5c3 2 9 2 12 0v-5" /></> },
  { href: "/services", t: "خدمات مجانية", d: "صيانة، تجديد معدات، وتجهيز صالونات من الخطوة الأولى.", i: <><path d="M14 7l3-3 3 3-3 3M17 4v6" /><path d="M4 20l9-9" /><circle cx="6" cy="18" r="2" /></> },
  { href: "/about", t: "من نحن", d: "قصة ستار نيشن والماركات التي نمثّلها.", i: <path d="M12 2l2.4 6.9H22l-6 4.4 2.3 7L12 16l-6.3 4.3 2.3-7-6-4.4h7.6z" /> },
  { href: "/contact", t: "تواصل معنا", d: "واتساب، اتصال، وزيارة المعرض.", i: <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" /> },
  { href: "/offers", t: "عروض خاصة", d: "عروض الكميات والمناسبات.", i: <><rect x="3" y="7" width="18" height="12" rx="2" /><path d="M3 11h18M8 7V5h8v2" /></>, gold: true },
];

const BG = ["linear-gradient(160deg,#3A2E25,#17130F)", "linear-gradient(160deg,#2B2622,#121010)", "linear-gradient(160deg,#4A2A30,#1A1012)", "linear-gradient(160deg,#2E2A26,#121010)", "linear-gradient(160deg,#283035,#0F1214)", "linear-gradient(160deg,#35302A,#13110F)"];

export default async function Home() {
  const [banners, depts, brands, featured] = await Promise.all([getBanners(), getDepartments(), getBrands(), getProducts({ featured: true, limit: 8 })]);
  const products = featured.length ? featured : await getProducts({ limit: 8 });
  const slides: Slide[] = banners.length
    ? banners.map((b) => ({ kicker: b.kicker ?? "STAR NATION", title: b.title, subtitle: b.subtitle ?? "", image: b.image_url, link: b.link || "/shop", cta: "تسوّق الآن" }))
    : DEFAULT_SLIDES;
  const marquee = brands.length ? brands.map((b) => b.name) : ["STAR NATION"];

  return (
    <>
      <Hero slides={slides} stats={[{ n: String(depts.length), t: "أقسام متخصصة" }, { n: "B2B", t: "أسعار جملة عند الطلب" }, { n: "100%", t: "منتجات أصلية" }]} />

      {/* departments as sliding doors */}
      <section className="mx-auto max-w-[1360px] px-5 pb-24 pt-10 md:px-10">
        <SectionHead eyebrow="01 — SHOP BY DEPARTMENT" title="اختر القسم، ثم الماركة" side="رحلة تسوّق من ثلاث خطوات: القسم ← الشركة ← المنتجات والأسعار، ثم تملأ سلّتك." />
        <div className="dept-row reveal grid grid-cols-2 gap-3.5 md:grid-cols-3 lg:flex lg:h-[460px]">
          {depts.map((d, k) => (
            <Link
              key={d.id}
              href={`/shop/${d.slug}`}
              className="dept-door group relative flex h-[300px] min-w-0 flex-col justify-end overflow-hidden rounded-[28px] border border-transparent p-7 hover:border-[#4A3F33] lg:h-auto lg:flex-1"
              style={{ background: BG[k % BG.length] }}
            >
              <span className="absolute right-7 top-6 font-serif text-[15px] tracking-[.2em]" style={{ color: d.accent }}>{d.name_en.toUpperCase()}</span>
              <span className="absolute left-7 top-6 font-serif text-lg text-mute">0{k + 1}</span>
              <DeptArt slug={d.slug} />
              <h3 className="relative font-display text-2xl font-semibold">{d.name_ar}</h3>
              <p className="relative mt-1.5 line-clamp-2 text-sm text-sand">{d.tagline}</p>
              <span className="relative mt-4 inline-flex w-fit items-center gap-2 rounded-full border border-gold/40 px-4 py-1.5 text-sm text-gold opacity-0 transition-all duration-500 group-hover:opacity-100">
                تصفّح الشركات ←
              </span>
            </Link>
          ))}
          <Link href="/services" className="dept-door group relative flex h-[300px] min-w-0 flex-col justify-end overflow-hidden rounded-[28px] bg-gold p-7 text-ink lg:h-auto lg:flex-1">
            <span className="absolute right-7 top-6 font-serif text-[15px] tracking-[.2em]">SERVICES</span>
            <DeptArt slug="services" />
            <h3 className="relative font-display text-2xl font-semibold">الخدمات</h3>
            <p className="relative mt-1.5 text-sm text-[#3A2E25]">دورات، صيانة، تجهيز صالونات</p>
          </Link>
        </div>
      </section>

      {/* brands marquee */}
      <section className="overflow-hidden border-y border-[#241F1B] py-9" aria-label="الماركات">
        <div className="marq flex gap-[90px] whitespace-nowrap px-10 font-serif text-[40px] tracking-[.12em] text-taupe">
          {Array.from({ length: Math.max(4, Math.ceil(12 / marquee.length)) }).flatMap((_, r) =>
            marquee.map((m, k) => (
              <span key={`${r}-${k}`} className="flex items-center gap-[90px]">
                <Link href={brands[k] ? `/brands/${brands[k].slug}` : "/brands"} className="transition-colors hover:text-gold-2">{m}</Link>
                <span className="text-gold">✦</span>
              </span>
            )),
          )}
        </div>
      </section>

      {/* best sellers */}
      {products.length > 0 && (
        <section className="mx-auto max-w-[1360px] px-5 py-24 md:px-10">
          <SectionHead eyebrow="02 — BEST SELLERS" title="الأكثر طلباً هذا الشهر" more={{ href: "/shop", t: "عرض الكل" }} />
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {products.map((p, k) => (
              <ProductCard key={p.id} p={p} index={k} />
            ))}
          </div>
        </section>
      )}

      {/* wholesale band */}
      <section className="mx-auto max-w-[1360px] px-5 pb-24 md:px-10">
        <div className="reveal relative grid items-center gap-12 overflow-hidden rounded-[36px] bg-[linear-gradient(120deg,#C9A96E,#E6CFA0_55%,#B08F57)] p-8 text-ink md:p-16 lg:grid-cols-[1fr_1.3fr]">
          <div aria-hidden="true" className="orbit absolute -left-24 -top-24 h-80 w-80 rounded-full border border-dashed border-ink/20" />
          <div className="relative">
            <p className="mb-3 font-serif text-[15px] tracking-[.32em]">FOR PROFESSIONALS</p>
            <h2 className="font-display text-4xl font-bold leading-tight md:text-[46px]">صالون أو محل؟<br />اطلب أسعار الجملة لسلّتك</h2>
            <Link href="/cart?mode=wholesale" className="mt-8 inline-flex h-14 items-center rounded-full bg-ink px-8 font-bold text-cream transition-transform hover:-translate-y-0.5">
              ابدأ طلب عرض سعر
            </Link>
          </div>
          <div className="relative grid gap-4 sm:grid-cols-3">
            {[
              ["01", "عبّئ سلّتك", "اختر المنتجات والكميات التي تحتاجها."],
              ["02", "أرسل طلب عرض سعر", "تصل السلة للإدارة لتسعيرها بالجملة."],
              ["03", "استلم السعر واعتمد", "يرجع لك العرض، توافق فيتحوّل لطلب."],
            ].map(([n, t, d], k) => (
              <div key={n} className={`rounded-[22px] p-6 ${k === 2 ? "bg-ink text-cream" : "border border-ink/20 bg-ink/[.06]"}`}>
                <div className={`font-serif text-[44px] ${k === 2 ? "text-gold" : ""}`}>{n}</div>
                <h3 className="mb-1.5 mt-2 text-lg font-bold">{t}</h3>
                <p className={`text-sm leading-7 ${k === 2 ? "text-sand" : "text-[#3A2E25]"}`}>{d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* home boxes from the sketch */}
      <section className="mx-auto max-w-[1360px] px-5 pb-24 md:px-10">
        <SectionHead eyebrow="03 — BEYOND PRODUCTS" title="أكثر من متجر" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {BOXES.map((b, k) => (
            <Link
              key={b.href}
              href={b.href}
              className={`reveal shine group flex min-h-[220px] flex-col justify-between rounded-3xl border p-7 transition-all duration-500 hover:-translate-y-1.5 ${b.gold ? "border-gold bg-gold text-ink" : "border-line hover:border-gold/50"}`}
              style={{ transitionDelay: `${k * 60}ms` }}
            >
              <svg aria-hidden="true" width="36" height="36" viewBox="0 0 24 24" fill="none" stroke={b.gold ? "#0E0C0B" : "#C9A96E"} strokeWidth="1.3" className="transition-transform duration-500 group-hover:scale-110">{b.i}</svg>
              <div>
                <h3 className="mb-1.5 font-display text-[22px]">{b.t}</h3>
                <p className={`text-sm leading-7 ${b.gold ? "text-[#3A2E25]" : "text-mute"}`}>{b.d}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </>
  );
}
