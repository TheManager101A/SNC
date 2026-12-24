import { cache } from "react";
import { createPublicClient } from "@/lib/supabase/public";

export type Department = { id: string; slug: string; name_ar: string; name_en: string; name_ru: string | null; tagline: string | null; tagline_en: string | null; tagline_ru: string | null; accent: string; sort: number; image_url?: string | null };
export type Section = { id: string; department_id: string; slug: string; name_ar: string; name_en: string | null; name_ru: string | null; sort: number };
export type Brand = { id: string; slug: string; name: string; name_ar: string | null; description: string | null; description_en: string | null; description_ru: string | null; logo_url: string | null; cover_url: string | null };
export type Product = {
  id: string;
  slug: string;
  name_ar: string;
  name_en: string | null;
  name_ru: string | null;
  name_he?: string | null;
  description: string | null;
  description_en: string | null;
  description_ru: string | null;
  size_label: string | null;
  price: number;
  base_price: number;
  discount_pct: number;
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
  department: { slug: string; name_ar: string; name_en: string; name_ru: string | null; name_he?: string | null } | null;
  section: { name_ar: string; name_en: string | null; name_ru: string | null } | null;
};
export type Banner = { id: string; kicker: string | null; title: string; subtitle: string | null; accent: string | null; cta: string | null; image_url: string | null; link: string | null; [k: string]: string | number | boolean | null };

const PRODUCT_COLS =
  "id, slug, name_ar, name_en, name_ru, name_he, description, description_en, description_ru, description_he, size_label, base_price:price, price:sn_sale_price, discount_pct:sn_discount_pct, compare_price, stock, image_url, images, tag, featured, brand_id, department_id, section_id, brand:sn_brands(name, slug), department:sn_departments(slug, name_ar, name_en, name_ru, name_he), section:sn_sections(name_ar, name_en, name_ru, name_he)";

const db = () => createPublicClient();

export const getDepartments = cache(async (): Promise<Department[]> => {
  const { data } = await db().from("sn_departments").select("*").eq("active", true).order("sort");
  return (data ?? []) as Department[];
});

export const getProductCount = cache(async () => {
  const { count } = await db().from("sn_products").select("id", { count: "exact", head: true }).eq("active", true);
  return count ?? 0;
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
  const { data } = await db().from("sn_brands").select("id, slug, name, name_ar, description, description_en, description_ru, description_he, logo_url, cover_url").eq("active", true).order("sort").order("name");
  return (data ?? []) as Brand[];
});

export const getBrand = cache(async (slug: string) => {
  const { data } = await db().from("sn_brands").select("id, slug, name, name_ar, description, description_en, description_ru, description_he, logo_url, cover_url").eq("slug", slug).eq("active", true).maybeSingle();
  return data as Brand | null;
});

/** Brands that carry products in a department (optionally one section), with their product counts. */
export const getDepartmentBrands = cache(async (departmentId: string, sectionId?: string) => {
  let q = db().from("sn_products").select("brand_id").eq("active", true).eq("department_id", departmentId).limit(5000);
  if (sectionId) q = q.eq("section_id", sectionId);
  const [{ data: rows }, { data: links }, brands] = await Promise.all([q, db().from("sn_brand_departments").select("brand_id").eq("department_id", departmentId), getBrands()]);
  const counts = new Map<string, number>();
  (rows ?? []).forEach((r) => r.brand_id && counts.set(r.brand_id, (counts.get(r.brand_id) ?? 0) + 1));
  // Brands linked to the department show even before they have products (not when filtering by a section)
  if (!sectionId) (links ?? []).forEach((l) => !counts.has(l.brand_id) && counts.set(l.brand_id, 0));
  return brands
    .filter((b) => counts.has(b.id))
    .map((b) => ({ ...b, count: counts.get(b.id)! }))
    .sort((a, b) => Number(b.count > 0) - Number(a.count > 0));
});

/** Section ids of a department that actually have products (optionally of one brand). */
export const getUsedSections = cache(async (departmentId: string, brandId?: string) => {
  let q = db().from("sn_products").select("section_id").eq("active", true).eq("department_id", departmentId).not("section_id", "is", null);
  if (brandId) q = q.eq("brand_id", brandId);
  const { data } = await q.limit(2000);
  return new Set((data ?? []).map((r) => r.section_id as string));
});

export const getBrandDepartments = cache(async (brandId: string) => {
  const [{ data }, { data: links }, depts] = await Promise.all([
    db().from("sn_products").select("department_id").eq("active", true).eq("brand_id", brandId).limit(5000),
    db().from("sn_brand_departments").select("department_id").eq("brand_id", brandId),
    getDepartments(),
  ]);
  const ids = new Set([...(data ?? []), ...(links ?? [])].map((r) => r.department_id));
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
  page?: number;
}): Promise<Product[]> {
  return (await getProductsPage(opts)).rows;
}

export async function getProductsPage(opts: {
  departmentId?: string;
  brandId?: string;
  sectionId?: string;
  featured?: boolean;
  search?: string;
  sort?: string;
  limit?: number;
  page?: number;
}): Promise<{ rows: Product[]; total: number }> {
  let q = db().from("sn_products").select(PRODUCT_COLS, { count: "exact" }).eq("active", true);
  if (opts.departmentId) q = q.eq("department_id", opts.departmentId);
  if (opts.brandId) q = q.eq("brand_id", opts.brandId);
  if (opts.sectionId) q = q.eq("section_id", opts.sectionId);
  if (opts.featured) q = q.eq("featured", true);
  if (opts.search) {
    const s = opts.search.replace(/[%,()]/g, " ").trim();
    q = q.or(`name_ar.ilike.%${s}%,name_en.ilike.%${s}%,name_ru.ilike.%${s}%,sku.ilike.%${s}%`);
  }
  if (opts.sort === "price-asc") q = q.order("price", { ascending: true });
  else if (opts.sort === "price-desc") q = q.order("price", { ascending: false });
  else q = q.order("featured", { ascending: false }).order("created_at", { ascending: false });
  const size = opts.limit ?? 48;
  const from = ((opts.page ?? 1) - 1) * size;
  q = q.range(from, from + size - 1);
  const { data, count } = await q;
  return { rows: (data ?? []) as unknown as Product[], total: count ?? 0 };
}

export const getProduct = cache(async (slug: string) => {
  const { data } = await db().from("sn_products").select(PRODUCT_COLS).eq("slug", slug).eq("active", true).maybeSingle();
  return data as unknown as Product | null;
});

export const getBanners = cache(async (): Promise<Banner[]> => {
  const { data } = await db().from("sn_banners").select("*").eq("active", true).order("sort");
  return (data ?? []) as Banner[];
});

export const getSettings = cache(async (): Promise<Record<string, string>> => {
  const { data } = await db().from("sn_settings").select("key, value");
  return Object.fromEntries((data ?? []).map((r) => [r.key, r.value ?? ""]));
});

/** Products shown floating around the logo on the home hero. */
export async function getStageProducts(ids: string[]) {
  if (!ids.length) return [];
  const { data } = await db().from("sn_products").select("id, slug, name_ar, name_en, name_ru, name_he, image_url").in("id", ids).eq("active", true);
  return (data ?? []) as { id: string; slug: string; name_ar: string; name_en: string | null; name_ru: string | null; name_he: string | null; image_url: string | null }[];
}

export type Program = { id: string; kind: "course" | "service"; title: string; description: string | null; image_url: string | null; date_label: string | null; price: number | null; announce: boolean; sort: number; [k: string]: string | number | boolean | null };

export const getPrograms = cache(async (kind?: "course" | "service"): Promise<Program[]> => {
  let q = db().from("sn_programs").select("*").eq("active", true).order("announce", { ascending: false }).order("sort").order("created_at", { ascending: false });
  if (kind) q = q.eq("kind", kind);
  const { data } = await q;
  return (data ?? []) as Program[];
});
