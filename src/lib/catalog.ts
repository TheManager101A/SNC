import { cache } from "react";
import { createPublicClient } from "@/lib/supabase/public";

export type Department = { id: string; slug: string; name_ar: string; name_en: string; tagline: string | null; accent: string; sort: number };
export type Section = { id: string; department_id: string; slug: string; name_ar: string; name_en: string | null; sort: number };
export type Brand = { id: string; slug: string; name: string; name_ar: string | null; description: string | null; logo_url: string | null; cover_url: string | null };
export type Product = {
  id: string;
  slug: string;
  name_ar: string;
  name_en: string | null;
  description: string | null;
  size_label: string | null;
  price: number;
  compare_price: number | null;
  stock: number;
  image_url: string | null;
  images: string[];
  tag: string | null;
  featured: boolean;
  brand_id: string | null;
  department_id: string | null;
  section_id: string | null;
  brand: { name: string; slug: string } | null;
  department: { slug: string; name_ar: string } | null;
};
export type Banner = { id: string; kicker: string | null; title: string; subtitle: string | null; image_url: string | null; link: string | null };

const PRODUCT_COLS =
  "id, slug, name_ar, name_en, description, size_label, price, compare_price, stock, image_url, images, tag, featured, brand_id, department_id, section_id, brand:sn_brands(name, slug), department:sn_departments(slug, name_ar)";

const db = () => createPublicClient();

export const getDepartments = cache(async (): Promise<Department[]> => {
  const { data } = await db().from("sn_departments").select("*").eq("active", true).order("sort");
  return (data ?? []) as Department[];
});

export const getDepartment = cache(async (slug: string) => {
  const { data } = await db().from("sn_departments").select("*").eq("slug", slug).eq("active", true).maybeSingle();
  return data as Department | null;
});

export const getSections = cache(async (departmentId: string): Promise<Section[]> => {
  const { data } = await db().from("sn_sections").select("*").eq("department_id", departmentId).order("sort");
  return (data ?? []) as Section[];
});

export const getBrands = cache(async (): Promise<Brand[]> => {
  const { data } = await db().from("sn_brands").select("id, slug, name, name_ar, description, logo_url, cover_url").eq("active", true).order("sort").order("name");
  return (data ?? []) as Brand[];
});

export const getBrand = cache(async (slug: string) => {
  const { data } = await db().from("sn_brands").select("id, slug, name, name_ar, description, logo_url, cover_url").eq("slug", slug).eq("active", true).maybeSingle();
  return data as Brand | null;
});

/** Brands that carry products in a department (optionally one section), with their product counts. */
export const getDepartmentBrands = cache(async (departmentId: string, sectionId?: string) => {
  let q = db().from("sn_products").select("brand_id").eq("active", true).eq("department_id", departmentId);
  if (sectionId) q = q.eq("section_id", sectionId);
  const [{ data: rows }, brands] = await Promise.all([q, getBrands()]);
  const counts = new Map<string, number>();
  (rows ?? []).forEach((r) => r.brand_id && counts.set(r.brand_id, (counts.get(r.brand_id) ?? 0) + 1));
  return brands.filter((b) => counts.has(b.id)).map((b) => ({ ...b, count: counts.get(b.id)! }));
});

export const getBrandDepartments = cache(async (brandId: string) => {
  const [{ data }, depts] = await Promise.all([
    db().from("sn_products").select("department_id").eq("active", true).eq("brand_id", brandId),
    getDepartments(),
  ]);
  const ids = new Set((data ?? []).map((r) => r.department_id));
  return depts.filter((d) => ids.has(d.id));
});

export async function getProducts(opts: {
  departmentId?: string;
  brandId?: string;
  sectionId?: string;
  featured?: boolean;
  search?: string;
  sort?: string;
  limit?: number;
}): Promise<Product[]> {
  let q = db().from("sn_products").select(PRODUCT_COLS).eq("active", true);
  if (opts.departmentId) q = q.eq("department_id", opts.departmentId);
  if (opts.brandId) q = q.eq("brand_id", opts.brandId);
  if (opts.sectionId) q = q.eq("section_id", opts.sectionId);
  if (opts.featured) q = q.eq("featured", true);
  if (opts.search) {
    const s = opts.search.replace(/[%,()]/g, " ").trim();
    q = q.or(`name_ar.ilike.%${s}%,name_en.ilike.%${s}%,description.ilike.%${s}%`);
  }
  if (opts.sort === "price-asc") q = q.order("price", { ascending: true });
  else if (opts.sort === "price-desc") q = q.order("price", { ascending: false });
  else q = q.order("featured", { ascending: false }).order("created_at", { ascending: false });
  if (opts.limit) q = q.limit(opts.limit);
  const { data } = await q;
  return (data ?? []) as unknown as Product[];
}

export const getProduct = cache(async (slug: string) => {
  const { data } = await db().from("sn_products").select(PRODUCT_COLS).eq("slug", slug).eq("active", true).maybeSingle();
  return data as unknown as Product | null;
});

export const getBanners = cache(async (): Promise<Banner[]> => {
  const { data } = await db().from("sn_banners").select("id, kicker, title, subtitle, image_url, link").eq("active", true).order("sort");
  return (data ?? []) as Banner[];
});

export const getSettings = cache(async (): Promise<Record<string, string>> => {
  const { data } = await db().from("sn_settings").select("key, value");
  return Object.fromEntries((data ?? []).map((r) => [r.key, r.value ?? ""]));
});
