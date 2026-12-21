import Link from "next/link";
import { InfoHero } from "@/components/InfoHero";
import { ProductCard } from "@/components/ProductCard";
import { getProducts } from "@/lib/catalog";
import { getT } from "@/lib/lang-server";
import { tri } from "@/lib/tri";

export const metadata = { title: "Offers" };
export const dynamic = "force-dynamic";

export default async function OffersPage() {
  const [all, { lang: l, T }] = await Promise.all([getProducts({ limit: 2000 }), getT()]);
  const offers = all.filter((p) => Number(p.discount_pct) > 0 || (p.compare_price && Number(p.compare_price) > Number(p.price)) || p.tag === "عرض");
  return (
    <>
      <InfoHero eyebrow="SPECIAL OFFERS" title={T("boxOffers")} lead={tri(l, { ar: "عروض الكميات والمناسبات. للتجّار: اطلب عرض سعر جملة على أي سلة.", en: "Volume and seasonal offers. Traders: request a wholesale quote on any cart.", ru: "Оптовые и сезонные акции. Профессионалам — оптовый запрос на любую корзину.", he: "מבצעי כמויות ועונות. בעלי עסקים: בקשו הצעה סיטונאית לכל סל." })} />
      <div className="mx-auto max-w-none px-4 py-20 sm:px-6 lg:px-10 2xl:px-16">
        {offers.length === 0 ? (
          <div className="text-center text-mute">{tri(l, { ar: "لا توجد عروض حالياً.", en: "No offers right now.", ru: "Сейчас акций нет.", he: "אין מבצעים כרגע." })} <Link href="/cart?mode=wholesale" className="text-gold">{T("proQcta")}</Link></div>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6">{offers.sort((a, b) => Number(b.discount_pct) - Number(a.discount_pct)).map((p, k) => <ProductCard key={p.id} p={p} index={k} />)}</div>
        )}
      </div>
    </>
  );
}
