"use client";
/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { useEffect, useState } from "react";
import { useLang } from "./LangProvider";
import { Monogram } from "./Monogram";

export type StageItem = { image: string; href: string | null; name: string } | null;
export type Slide = { kicker: string; title: string; accent?: string; subtitle: string; image?: string | null; link: string; cta: string };

const DURATION = 6500;

const DEFAULTS = [
  (
    <div key="d0" aria-hidden="true" className="float absolute right-10 top-[70px] w-[78px]">
            <div className="mx-auto h-[26px] w-[30px] rounded-[6px_6px_2px_2px] bg-[linear-gradient(90deg,#8C7552,#E6CFA0,#8C7552)]" />
            <div className="grid h-[124px] place-items-center rounded-[14px] border border-taupe bg-[linear-gradient(100deg,#2B2420,#57493C_45%,#2B2420)] font-serif text-[11px] tracking-[.2em] text-gold">SERUM</div>
          </div>
  ),
  (
    <div key="d1" aria-hidden="true" className="float absolute bottom-20 left-8 w-[110px]" style={{ animationDelay: "-2s" }}>
            <div className="h-[22px] rounded-t-[10px] bg-[linear-gradient(90deg,#8C7552,#E6CFA0,#8C7552)]" />
            <div className="grid h-16 place-items-center rounded-b-[18px] bg-[linear-gradient(100deg,#EFE6D6,#FFFFFF_45%,#D9CDB8)] font-serif text-[11px] tracking-[.2em] text-[#5A4B3A]">DAY CREAM</div>
          </div>
  ),
  (
    <div key="d2" aria-hidden="true" className="float absolute bottom-10 right-28 w-11" style={{ animationDelay: "-4s" }}>
            <div className="mx-auto h-[30px] w-4 rounded-[3px] bg-gold" />
            <div className="h-[90px] rounded-[10px] border border-[#5A2E36] bg-[linear-gradient(100deg,#3B1F24,#7A3E49_45%,#3B1F24)]" />
          </div>
  ),
];



/** Cinematic hero: the logo draws itself on a gold orbit stage while headline slides rotate automatically. */
export function Hero({ slides, stats, stage = [] }: { slides: Slide[]; stats: { n: string; t: string }[]; stage?: StageItem[] }) {
  const { T } = useLang();
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const [still, setStill] = useState(false);
  const n = slides.length;

  useEffect(() => {
    const m = matchMedia("(prefers-reduced-motion: reduce)");
    const on = () => setStill(m.matches);
    on();
    m.addEventListener("change", on);
    return () => m.removeEventListener("change", on);
  }, []);
  useEffect(() => {
    if (paused || still || n < 2) return;
    const t = setTimeout(() => setI((x) => (x + 1) % n), DURATION);
    return () => clearTimeout(t);
  }, [i, paused, still, n]);

  const s = slides[i];
  return (
    <section
      className="relative overflow-hidden"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      aria-roledescription="carousel"
      aria-label={T("h1Kicker")}
    >
      {/* slide photo backdrop (only when the slide has a photo) */}
      {slides.map((x, k) =>
        x.image ? (
          <div key={k} aria-hidden="true" className={`absolute inset-0 transition-opacity duration-[1400ms] ${k === i ? "opacity-100" : "opacity-0"}`}>
            <img src={x.image} alt="" className={`h-full w-full object-cover opacity-35 ${k === i ? "kenburns" : ""}`} />
            <div className="absolute inset-0 bg-gradient-to-l from-ink via-ink/85 to-ink/40 ltr:bg-gradient-to-r" />
          </div>
        ) : null,
      )}
      <div aria-hidden="true" className="pointer-events-none absolute -end-40 top-20 h-[520px] w-[520px] rounded-full bg-gold/10 blur-[120px]" />

      <div className="relative mx-auto grid min-h-[640px] max-w-none grid-cols-[minmax(0,1fr)] items-center gap-10 px-5 pb-20 pt-8 md:px-10 lg:grid-cols-[1.05fr_1fr] 2xl:min-h-[760px]">
        <div key={i} className="relative z-10">
          <p className="rise eyebrow mb-5 text-lg">{s.kicker}</p>
          <h1 className="rise font-display text-[40px] font-semibold leading-[1.12] sm:text-6xl lg:text-[68px] 2xl:text-[84px]" style={{ animationDelay: ".15s" }}>
            {s.title}
            {s.accent && (
              <>
                <br />
                <span className="sheen">{s.accent}</span>
              </>
            )}
          </h1>
          <p className="rise mt-7 max-w-[540px] text-lg leading-[1.9] text-sand" style={{ animationDelay: ".3s" }}>{s.subtitle}</p>
          <div className="rise mt-9 flex flex-wrap gap-3.5" style={{ animationDelay: ".45s" }}>
            <Link href={s.link} className="btn-gold shine h-14 px-9 text-base">
              {s.cta} <span aria-hidden="true" className="inline-block ltr:rotate-180">←</span>
            </Link>
            <Link href="/cart?mode=wholesale" className="btn-ghost h-14">{T("iAmSalon")}</Link>
          </div>
          <div className="rise mt-14 flex flex-wrap gap-11" style={{ animationDelay: ".6s" }}>
            {stats.map((x) => (
              <div key={x.t}>
                <div className="font-serif text-[40px] leading-none text-cream">{x.n}</div>
                <div className="mt-2 text-[13px] text-mute">{x.t}</div>
              </div>
            ))}
          </div>
        </div>

        {/* logo stage */}
        <div className="relative order-first grid w-full min-w-0 place-items-center overflow-x-clip lg:order-none lg:h-[600px] lg:overflow-visible">
          <div className="relative -my-[135px] grid h-[600px] w-[600px] shrink-0 scale-[.55] place-items-center sm:-my-[90px] sm:scale-[.7] lg:my-0 lg:scale-100">
          <div aria-hidden="true" className="absolute h-[560px] w-[560px] rounded-full bg-[radial-gradient(circle,var(--stage1)_0%,var(--color-coal)_55%,transparent_72%)]" />
          <div aria-hidden="true" className="orbit absolute h-[520px] w-[520px] rounded-full border border-dashed border-[var(--orbit)]">
            <span className="absolute -top-1.5 left-1/2 h-3 w-3 rounded-full bg-gold shadow-[0_0_24px_#C9A96E]" />
            <span className="absolute bottom-[60px] left-[30px] h-[7px] w-[7px] rounded-full bg-gold-2" />
          </div>
          <div aria-hidden="true" className="orbit-rev absolute h-[420px] w-[420px] rounded-full border border-[var(--orbit-2)]">
            <span className="absolute -right-1 top-1/2 h-2 w-2 rounded-full bg-gold/70" />
          </div>
          <Monogram className="relative w-[250px] drop-shadow-[0_0_30px_rgba(201,169,110,.35)]" />
          <p aria-hidden="true" className="absolute bottom-3 font-serif text-[13px] tracking-[.55em] text-gold-3">STAR NATION · COSMETICS</p>
          {[0, 1, 2].map((k) => {
            const it = stage[k];
            const P = ["right-10 top-[70px]","bottom-20 left-8","bottom-10 right-28"][k];
            const S = ["h-[150px] w-[118px]","h-[120px] w-[140px]","h-[140px] w-[104px]"][k];
            const D = ["0s","-2s","-4s"][k];
            if (!it) return DEFAULTS[k];
            const card = (
              <span className={`grid ${S} place-items-center overflow-hidden rounded-[22px] border border-gold/30 bg-[radial-gradient(circle_at_50%_40%,#ffffff,#efe6d6_75%)] p-2.5 shadow-[0_24px_50px_-22px_rgba(0,0,0,.6)] transition-transform duration-500 hover:scale-105`}>
                <img src={it.image} alt={it.name} className="h-full w-full object-contain mix-blend-multiply" />
              </span>
            );
            return (
              <div key={k} className={`float absolute z-10 ${P}`} style={{ animationDelay: D }}>
                {it.href ? <Link href={it.href} title={it.name} className="block">{card}</Link> : card}
              </div>
            );
          })}
          </div>
        </div>
      </div>

      {n > 1 && (
        <div className="absolute inset-x-0 bottom-8 z-10 mx-auto flex max-w-none items-center gap-3 px-4 sm:px-6 lg:px-10 2xl:px-16">
          {slides.map((x, k) => (
            <button
              key={k}
              onClick={() => setI(k)}
              aria-label={`${k + 1}: ${x.kicker}`}
              aria-current={k === i}
              className="relative h-1 w-16 overflow-hidden rounded-full bg-line-2"
            >
              {k === i && <span key={`${i}-${paused}`} className="progress absolute inset-0 bg-gold" style={{ animationDuration: `${DURATION}ms`, animationPlayState: paused || still ? "paused" : "running" }} />}
              {k < i && <span className="absolute inset-0 bg-gold/50" />}
            </button>
          ))}
          <span dir="ltr" className="ms-3 font-serif text-sm tracking-widest text-mute">
            0{i + 1} / 0{n}
          </span>
        </div>
      )}
    </section>
  );
}
