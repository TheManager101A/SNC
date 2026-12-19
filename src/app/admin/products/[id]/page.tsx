import Link from "next/link";
import { notFound } from "next/navigation";
import { deleteProduct } from "@/app/admin/actions";
import { ConfirmButton } from "@/components/admin/Confirm";
import { ProductForm } from "@/components/admin/ProductForm";
import { createServerSupabase } from "@/lib/supabase/server";
import { productOptions } from "../options";

export default async function EditProduct({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const db = await createServerSupabase();
  const [{ data: p }, o] = await Promise.all([db.from("sn_products").select("*").eq("id", id).maybeSingle(), productOptions()]);
  if (!p) notFound();
  return (
    <>
      <Link href="/admin/products" className="text-sm text-gold-3">→ المنتجات</Link>
      <div className="mb-6 mt-2 flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-[34px]">{p.name_ar}</h1>
        <form action={deleteProduct}>
          <input type="hidden" name="id" value={p.id} />
          <ConfirmButton message="حذف المنتج نهائياً؟" className="rounded-full border border-[#E5C4C4] px-4 py-2 text-sm text-[#9B2C2C] hover:bg-[#F4E1E1]">حذف المنتج</ConfirmButton>
        </form>
      </div>
      <ProductForm p={p} {...o} />
    </>
  );
}
