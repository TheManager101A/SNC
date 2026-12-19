import Link from "next/link";
import type { Metadata } from "next";
import { DeptArt } from "@/components/DeptArt";
import { StepTracker } from "@/components/StepTracker";
import { getDepartments } from "@/lib/catalog";

export const metadata: Metadata = { title: "المتجر" };
export const dynamic = "force-dynamic";

const BG = ["linear-gradient(160deg,#3A2E25,#17130F)", "linear-gradient(160deg,#2B2622,#121010)", "linear-gradient(160deg,#4A2A30,#1A1012)", "linear-gradient(160deg,#2E2A26,#121010)", "linear-gradient(160deg,#283035,#0F1214)", "linear-gradient(160deg,#35302A,#13110F)"];

export default async function ShopPage() {
  const depts = await getDepartments();
  return (
    <div className="mx-auto max-w-[1360px] px-5 pb-24 pt-10 md:px-10">
      <div className="mb-10 flex flex-wrap items-end justify-between gap-6">
        <div>
          <p className="eyebrow rise mb-2.5">THE SHOP</p>
          <h1 className="rise font-display text-5xl font-semibold md:text-[56px]" style={{ animationDelay: ".1s" }}>اختر القسم المطلوب</h1>
        </div>
        <StepTracker step={1} />
      </div>
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {depts.map((d, k) => (
          <Link
            key={d.id}
            href={`/shop/${d.slug}`}
            className="group rise relative flex h-[340px] flex-col justify-end overflow-hidden rounded-[30px] border border-line p-8 transition-all duration-500 hover:-translate-y-2 hover:border-gold/50"
            style={{ background: BG[k % BG.length], animationDelay: `${k * 80}ms` }}
          >
            <span aria-hidden="true" className="orbit absolute -left-20 -top-20 h-64 w-64 rounded-full border border-dashed border-[#4A3F33] opacity-60" />
            <span className="absolute right-8 top-7 font-serif text-base tracking-[.22em]" style={{ color: d.accent }}>{d.name_en.toUpperCase()}</span>
            <span className="absolute left-8 top-7 font-serif text-2xl text-taupe">0{k + 1}</span>
            <DeptArt slug={d.slug} />
            <h2 className="relative font-display text-3xl font-semibold">{d.name_ar}</h2>
            <p className="relative mt-2 text-sand">{d.tagline}</p>
            <span className="relative mt-5 flex items-center gap-2 text-gold">
              اختر الشركة
              <span aria-hidden="true" className="transition-transform duration-500 group-hover:-translate-x-2">←</span>
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}
