import Link from "next/link";
import { Monogram } from "@/components/Monogram";

export default function NotFound() {
  return (
    <div className="mx-auto grid min-h-screen max-w-xl place-items-center px-5 py-28 text-center">
      <Monogram className="w-28" />
      <h1 className="mt-8 font-display text-4xl">الصفحة غير موجودة</h1>
      <Link href="/" className="btn-gold mt-8">الرئيسية</Link>
    </div>
  );
}
