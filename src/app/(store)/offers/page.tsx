import Link from "next/link";
import { InfoHero } from "@/components/InfoHero";
import { ProductCard } from "@/components/ProductCard";
import { getProducts } from "@/lib/catalog";

export const metadata = { title: "عروض خاصة" };
export const dynamic = "force-dynamic";

export default async function OffersPage() {
  const all = await getProducts({ limit: 200 });
  const offers = all.filter((p) => (p.compare_price && Number(p.compare_price) > Number(p.price)) || p.tag === "عرض");
  return (
    <>
      <InfoHero eyebrow="SPECIAL OFFERS" title="عروض خاصة" lead="عروض الكميات والمناسبات. للتجّار: اطلب عرض سعر جملة على أي سلة." />
      <div className="mx-auto max-w-[1360px] px-5 py-20 md:px-10">
        {offers.length === 0 ? (
          <div className="text-center text-mute">لا توجد عروض حالياً. <Link href="/cart?mode=wholesale" className="text-gold">اطلب سعر جملة</Link></div>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">{offers.map((p, k) => <ProductCard key={p.id} p={p} index={k} />)}</div>
        )}
      </div>
    </>
  );
}
