import Link from "next/link";
import { ProductForm } from "@/components/admin/ProductForm";
import { productOptions } from "../options";

export default async function NewProduct() {
  const o = await productOptions();
  return (
    <>
      <Link href="/admin/products" className="text-sm text-gold-3">→ المنتجات</Link>
      <h1 className="mb-6 mt-2 font-display text-[34px]">منتج جديد</h1>
      <ProductForm {...o} />
    </>
  );
}
