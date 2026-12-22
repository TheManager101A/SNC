"use client";
/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { useMemo, useState } from "react";

export type BB = { id: string; slug: string; name: string; name_ar: string | null; desc: string; logo: string | null; cover: string | null; count?: number; href: string };
export type BGroup = { slug: string; name: string; nameEn: string; accent: string | null; href: string; brands: BB[] };
type L = { search: string; all: string; none: string; soon: string; view: string; results: string };

const norm = (s: string) => s.toLowerCase().replace(/[\s.\-_']/g, "").replace(/[أإآ]/g, "ا").replace(/ة/g, "ه").replace(/ى/g, "ي");

function Tile({ b, k, soon }: { b: BB; k: number; soon: string }) {
  return (
    <Link href={b.href} className="card-lift group rise relative grid h-48 place-items-center overflow-hidden rounded-[28px] border border-line bg-coal text-center transition-all duration-500 hover:-translate-y-2 hover:border-gold/60 sm:h-56" style={{ animationDelay: `${Math.min(k, 12) * 50}ms` }}>
      {b.cover && <img src={b.cover} alt="" className="absolute inset-0 h-full w-full object-cover opacity-25 transition-opacity group-hover:opacity-40" />}
      <span aria-hidden="true" className="orbit absolute -bottom-24 -start-16 h-56 w-56 rounded-full border border-dashed border-[var(--orbit)]" />
      <div className="relative px-5">
        {b.logo ? <img src={b.logo} alt={b.name} className="mx-auto max-h-20 w-auto" /> : <span className="block break-words font-serif text-[clamp(24px,2.6vw,36px)] leading-tight tracking-[.12em] group-hover:text-gold-2">{b.name}</span>}
        {b.desc && <span className="mt-2 block text-sm text-mute">{b.desc}</span>}
      </div>
      {b.count === 0 && <span className="absolute end-5 top-4 text-xs text-mute">{soon}</span>}
    </Link>
  );
}

export function BrandsBrowser({ groups, rest, L }: { groups: BGroup[]; rest: BB[]; L: L }) {
  const [q, setQ] = useState("");
  const [dept, setDept] = useState("");
  const query = norm(q.trim());
  const match = (b: BB) => !query || norm(b.name).includes(query) || norm(b.name_ar ?? "").includes(query);

  const shown = useMemo(
    () => groups.filter((g) => !dept || g.slug === dept).map((g) => ({ ...g, brands: g.brands.filter(match) })).filter((g) => g.brands.length > 0),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [groups, dept, query],
  );
  const restShown = !dept ? rest.filter(match) : [];
  const total = shown.reduce((n, g) => n + g.brands.length, 0) + restShown.length;
  const chip = (on: boolean) => `flex h-10 shrink-0 items-center gap-2 whitespace-nowrap rounded-full border px-4 text-sm transition-colors sm:h-11 sm:px-5 ${on ? "border-gold bg-gold text-ink" : "border-line-2 text-sand hover:border-gold/60"}`;

  return (
    <>
      <div className="rise mb-5 flex flex-col gap-3 sm:flex-row sm:items-center" style={{ animationDelay: ".15s" }}>
        <label className="relative flex-1 sm:max-w-xl">
          <span className="sr-only">{L.search}</span>
          <svg aria-hidden="true" className="pointer-events-none absolute start-4 top-1/2 -translate-y-1/2 text-mute" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
          <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={L.search} className="field h-12 w-full !rounded-full !ps-12" />
        </label>
        {(query || dept) && <span className="text-sm text-mute">{total} {L.results}</span>}
      </div>
      <nav className="rise no-scrollbar -mx-4 mb-12 flex gap-2.5 overflow-x-auto px-4 sm:mx-0 sm:flex-wrap sm:px-0" style={{ animationDelay: ".2s" }}>
        <button type="button" onClick={() => setDept("")} className={chip(!dept)}>{L.all}</button>
        {groups.map((g) => (
          <button key={g.slug} type="button" onClick={() => setDept(dept === g.slug ? "" : g.slug)} className={chip(dept === g.slug)}>
            {g.name} <span className={dept === g.slug ? "text-ink/60" : "text-mute"}>{g.brands.length}</span>
          </button>
        ))}
      </nav>

      {total === 0 ? (
        <div className="grid place-items-center rounded-[30px] border border-dashed border-line-2 px-6 py-20 text-center text-mute">{L.none}</div>
      ) : (
        <div className="grid gap-16">
          {shown.map((g) => (
            <section key={g.slug}>
              <div className="mb-6 flex items-end justify-between gap-4 border-b border-line pb-4">
                <div>
                  <p className="door-accent eyebrow mb-1.5" style={{ color: g.accent ?? undefined }}>{g.nameEn.toUpperCase()}</p>
                  <h2 className="font-display text-3xl font-semibold sm:text-4xl">{g.name}</h2>
                </div>
                <Link href={g.href} className="shrink-0 text-sm text-gold hover:text-gold-2">{L.view} <span aria-hidden="true" className="inline-block ltr:rotate-180">←</span></Link>
              </div>
              <div className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 lg:grid-cols-4 2xl:grid-cols-6">
                {g.brands.map((b, k) => <Tile key={b.id} b={b} k={k} soon={L.soon} />)}
              </div>
            </section>
          ))}
          {restShown.length > 0 && (
            <div className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 lg:grid-cols-4 2xl:grid-cols-6">
              {restShown.map((b, k) => <Tile key={b.id} b={b} k={k} soon={L.soon} />)}
            </div>
          )}
        </div>
      )}
    </>
  );
}
