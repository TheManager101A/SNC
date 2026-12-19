import { ProductCard } from "@/components/ProductCard";
import { getProducts } from "@/lib/catalog";

export const metadata = { title: "بحث" };
export const dynamic = "force-dynamic";

export default async function SearchPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const q = ((await searchParams).q ?? "").trim();
  const products = q ? await getProducts({ search: q, limit: 60 }) : [];
  return (
    <div className="mx-auto max-w-[1360px] px-5 pb-24 pt-10 md:px-10">
      <p className="eyebrow mb-2.5">SEARCH</p>
      <h1 className="mb-3 font-display text-4xl">نتائج البحث عن «{q}»</h1>
      <form className="mb-10 mt-6 max-w-xl" action="/search">
        <label className="sr-only" htmlFor="q">بحث</label>
        <input id="q" name="q" defaultValue={q} className="field h-14 rounded-full" placeholder="ابحث عن منتج…" />
      </form>
      {products.length === 0 ? (
        <p className="text-mute">ما في نتائج. جرّب كلمة ثانية.</p>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {products.map((x, k) => <ProductCard key={x.id} p={x} index={k} />)}
        </div>
      )}
    </div>
  );
}
