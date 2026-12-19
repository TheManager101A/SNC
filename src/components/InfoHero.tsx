import { Monogram } from "./Monogram";

export function InfoHero({ eyebrow, title, lead }: { eyebrow: string; title: string; lead: string }) {
  return (
    <section className="relative overflow-hidden border-b border-line">
      <div aria-hidden="true" className="absolute -left-24 top-1/2 grid h-[420px] w-[420px] -translate-y-1/2 place-items-center">
        <div className="orbit absolute inset-0 rounded-full border border-dashed border-[#4A3F33]" />
        <Monogram className="w-40 opacity-30" label="" />
      </div>
      <div className="relative mx-auto max-w-[1360px] px-5 py-20 md:px-10">
        <p className="eyebrow rise mb-3">{eyebrow}</p>
        <h1 className="rise max-w-3xl font-display text-5xl font-semibold leading-tight md:text-6xl" style={{ animationDelay: ".1s" }}>{title}</h1>
        <p className="rise mt-6 max-w-2xl text-lg leading-9 text-sand" style={{ animationDelay: ".2s" }}>{lead}</p>
      </div>
    </section>
  );
}

export function FeatureGrid({ items }: { items: { t: string; d: string }[] }) {
  return (
    <div className="mx-auto grid max-w-[1360px] gap-5 px-5 py-20 sm:grid-cols-2 lg:grid-cols-4 md:px-10">
      {items.map((x, k) => (
        <div key={x.t} className="reveal rounded-3xl border border-line bg-coal p-7" style={{ transitionDelay: `${k * 70}ms` }}>
          <div className="font-serif text-4xl text-gold">0{k + 1}</div>
          <h2 className="mb-2 mt-4 font-display text-2xl">{x.t}</h2>
          <p className="leading-8 text-mute">{x.d}</p>
        </div>
      ))}
    </div>
  );
}
