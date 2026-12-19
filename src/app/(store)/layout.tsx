import { CartDrawer } from "@/components/CartDrawer";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";

const TICKER = [
  "أسعار جملة حصرية للصالونات والمحلات — قدّم طلب عرض سعر",
  "توصيل لكل المدن الفلسطينية",
  "منتجات أصلية من ماركات عالمية",
  "دورات تدريبية وصيانة أجهزة",
];

export default function StoreLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Header ticker={TICKER} />
      <main className="min-h-[60vh]">{children}</main>
      <Footer />
      <CartDrawer />
    </>
  );
}
