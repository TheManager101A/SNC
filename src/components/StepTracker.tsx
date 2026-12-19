import Link from "next/link";
import { getT } from "@/lib/lang-server";

/** The three-step path of the shop: department → brand → products. */
export async function StepTracker({ step, dept, brand }: { step: 1 | 2 | 3; dept?: { slug: string; name: string }; brand?: { slug: string; name: string } }) {
  const { T } = await getT();
  const steps = [
    { n: "01", t: dept?.name ?? T("stepDept"), href: "/shop" },
    { n: "02", t: brand?.name ?? T("stepBrand"), href: dept ? `/shop/${dept.slug}` : undefined },
    { n: "03", t: T("stepProducts"), href: undefined as string | undefined },
  ];
  return (
    <ol className="flex flex-wrap items-center gap-2" aria-label={T("theShop")}>
      {steps.map((s, i) => {
        const done = i + 1 < step;
        const cur = i + 1 === step;
        const cls = `flex h-11 items-center gap-2.5 rounded-full border px-4 text-sm transition-colors ${
          cur ? "border-gold bg-gold text-ink" : done ? "border-gold/50 text-gold-2 hover:bg-gold/10" : "border-line-2 text-mute"
        }`;
        const inner = (
          <>
            <span className="font-serif text-lg">{s.n}</span>
            <span className="max-w-[160px] truncate">{s.t}</span>
          </>
        );
        return (
          <li key={s.n} className="flex items-center gap-2" aria-current={cur ? "step" : undefined}>
            {done && s.href ? <Link href={s.href} className={cls}>{inner}</Link> : <span className={cls}>{inner}</span>}
            {i < 2 && <span aria-hidden="true" className={`h-px w-6 ${done ? "bg-gold" : "bg-line-2"}`} />}
          </li>
        );
      })}
    </ol>
  );
}
