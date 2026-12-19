import { ProductCard } from "@/components/ProductCard";
import { getProducts } from "@/lib/catalog";
import { getT } from "@/lib/lang-server";

export const metadata = { title: "Search" };
export const dynamic = "force-dynamic";

export default async function SearchPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const [{ T }, sp] = await Promise.all([getT(), searchParams]);
  const q = (sp.q ?? "").trim();
  const products = q ? await getProducts({ search: q, limit: 60 }) : [];
  return (
    <div className="mx-auto max-w-none px-5 pb-24 pt-10 md:px-10">
      <p className="eyebrow mb-2.5">SEARCH</p>
      <h1 className="mb-3 font-display text-4xl">{T("resultsFor")} «{q}»</h1>
      <form className="mb-10 mt-6 max-w-xl" action="/search">
        <label className="sr-only" htmlFor="q">{T("search")}</label>
        <input id="q" name="q" defaultValue={q} className="field h-14 rounded-full" placeholder={T("searchPh")} />
      </form>
      {products.length === 0 ? (
        <p className="text-mute">{T("noResults")}</p>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6">
          {products.map((x, k) => <ProductCard key={x.id} p={x} index={k} />)}
        </div>
      )}
    </div>
  );
}
