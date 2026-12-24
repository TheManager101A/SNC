"use server";
import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { slugify } from "@/lib/format";
import { createServerSupabase } from "@/lib/supabase/server";

const IMG = /^image\/(jpeg|png|webp|avif)$/;

async function ctx() {
  await requireAdmin();
  return createServerSupabase();
}

type Db = Awaited<ReturnType<typeof createServerSupabase>>;

async function upload(db: Db, file: FormDataEntryValue | null, folder: string): Promise<string | null> {
  if (!(file instanceof File) || file.size === 0) return null;
  if (!IMG.test(file.type)) throw new Error("صيغة الصورة غير مدعومة (JPG / PNG / WEBP)");
  if (file.size > 5 * 1024 * 1024) throw new Error("حجم الصورة أكبر من 5MB");
  const ext = file.type.split("/")[1].replace("jpeg", "jpg");
  const path = `${folder}/${randomUUID()}.${ext}`;
  const { error } = await db.storage.from("sn-media").upload(path, file, { contentType: file.type });
  if (error) throw new Error("تعذّر رفع الصورة");
  return db.storage.from("sn-media").getPublicUrl(path).data.publicUrl;
}

const str = (f: FormData, k: string) => {
  const v = f.get(k);
  return typeof v === "string" && v.trim() ? v.trim() : null;
};
const num = (f: FormData, k: string) => {
  const v = str(f, k);
  return v == null ? null : Number(v);
};

async function uniqueSlug(db: Db, table: string, base: string, id?: string) {
  let s = slugify(base);
  for (let i = 2; i < 50; i++) {
    const { data } = await db.from(table).select("id").eq("slug", s).maybeSingle();
    if (!data || data.id === id) return s;
    s = `${slugify(base)}-${i}`;
  }
  return `${slugify(base)}-${Date.now()}`;
}

/* ───────── products ───────── */
export async function saveProduct(_: unknown, f: FormData): Promise<{ error?: string }> {
  const db = await ctx();
  const id = str(f, "id");
  try {
    const name = str(f, "name_ar");
    if (!name) return { error: "اسم المنتج مطلوب" };
    const main = await upload(db, f.get("image"), "products");
    const extra: string[] = [];
    for (const file of f.getAll("gallery")) {
      const u = await upload(db, file, "products");
      if (u) extra.push(u);
    }
    const keep = f.getAll("keep_images").map(String);
    const row = {
      name_ar: name,
      name_en: str(f, "name_en"),
      name_ru: str(f, "name_ru"),
      name_he: str(f, "name_he"),
      description_he: str(f, "description_he"),
      description_en: str(f, "description_en"),
      description_ru: str(f, "description_ru"),
      brand_id: str(f, "brand_id"),
      department_id: str(f, "department_id"),
      section_id: str(f, "section_id"),
      description: str(f, "description"),
      size_label: str(f, "size_label"),
      price: num(f, "price") ?? 0,
      compare_price: num(f, "compare_price"),
      stock: num(f, "stock") ?? 0,
      sku: str(f, "sku"),
      barcode: str(f, "barcode"),
      tag: str(f, "tag"),
      featured: f.get("featured") === "on",
      active: f.get("active") === "on",
      images: [...keep, ...extra],
      updated_at: new Date().toISOString(),
      ...(main ? { image_url: main } : f.get("remove_image") === "on" ? { image_url: null } : {}),
    };
    if (id) {
      const { error } = await db.from("sn_products").update(row).eq("id", id);
      if (error) return { error: "تعذّر الحفظ: " + error.message };
    } else {
      const slug = await uniqueSlug(db, "sn_products", str(f, "name_en") ?? name);
      const { error } = await db.from("sn_products").insert({ ...row, slug });
      if (error) return { error: "تعذّر الحفظ: " + error.message };
    }
  } catch (e) {
    return { error: (e as Error).message };
  }
  revalidatePath("/", "layout");
  redirect("/admin/products?saved=1");
}

export async function deleteProduct(f: FormData) {
  const db = await ctx();
  await db.from("sn_products").delete().eq("id", String(f.get("id")));
  revalidatePath("/", "layout");
  redirect("/admin/products");
}

export async function deleteDemoProducts() {
  const db = await ctx();
  await db.from("sn_products").delete().eq("is_demo", true);
  revalidatePath("/", "layout");
  redirect("/admin/products");
}

export async function toggleProduct(f: FormData) {
  const db = await ctx();
  await db.from("sn_products").update({ active: f.get("active") === "true" }).eq("id", String(f.get("id")));
  revalidatePath("/admin/products");
}

/* ───────── brands ───────── */
export async function saveBrand(_: unknown, f: FormData): Promise<{ error?: string; ok?: boolean }> {
  const db = await ctx();
  const id = str(f, "id");
  try {
    const name = str(f, "name");
    if (!name) return { error: "اسم الماركة مطلوب" };
    const logo = await upload(db, f.get("logo"), "brands");
    const cover = await upload(db, f.get("cover"), "brands");
    const row = {
      name,
      name_ar: str(f, "name_ar"),
      description: str(f, "description"),
      website: str(f, "website"),
      sort: num(f, "sort") ?? 0,
      active: f.get("active") === "on",
      ...(logo ? { logo_url: logo } : {}),
      ...(cover ? { cover_url: cover } : {}),
    };
    const { data: saved, error } = id
      ? await db.from("sn_brands").update(row).eq("id", id).select("id").single()
      : await db.from("sn_brands").insert({ ...row, slug: await uniqueSlug(db, "sn_brands", name) }).select("id").single();
    if (error) return { error: error.message };
    if (f.get("depts_sent") === "1") {
      const depts = f.getAll("dept_ids").map(String).filter(Boolean);
      await db.from("sn_brand_departments").delete().eq("brand_id", saved.id);
      if (depts.length) {
        const { error: e2 } = await db.from("sn_brand_departments").insert(depts.map((department_id) => ({ brand_id: saved.id, department_id })));
        if (e2) return { error: e2.message };
      }
    }
  } catch (e) {
    return { error: (e as Error).message };
  }
  revalidatePath("/", "layout");
  return { ok: true };
}

export async function deleteBrand(f: FormData) {
  const db = await ctx();
  await db.from("sn_brands").delete().eq("id", String(f.get("id")));
  revalidatePath("/", "layout");
}

/* ───────── departments & sections ───────── */
export async function saveDepartment(f: FormData) {
  const db = await ctx();
  const id = str(f, "id");
  const row = {
    name_ar: str(f, "name_ar") ?? "",
    name_en: str(f, "name_en") ?? "",
    tagline: str(f, "tagline"),
    accent: str(f, "accent") ?? "#C9A96E",
    sort: num(f, "sort") ?? 0,
    active: f.get("active") === "on",
  };
  if (!row.name_ar || !row.name_en) return;
  const img = await upload(db, f.get("image"), "departments");
  const imageField: { image_url?: string | null } = img ? { image_url: img } : f.get("remove_image") === "on" ? { image_url: null } : {};
  if (id) await db.from("sn_departments").update({ ...row, ...imageField }).eq("id", id);
  else await db.from("sn_departments").insert({ ...row, ...imageField, slug: await uniqueSlug(db, "sn_departments", row.name_en) });
  revalidatePath("/", "layout");
}

export async function saveSection(f: FormData) {
  const db = await ctx();
  const id = str(f, "id");
  const name = str(f, "name_ar");
  if (!name) return;
  const row = { name_ar: name, name_en: str(f, "name_en"), sort: num(f, "sort") ?? 0 };
  if (id) await db.from("sn_sections").update(row).eq("id", id);
  else await db.from("sn_sections").insert({ ...row, department_id: String(f.get("department_id")), slug: slugify(str(f, "name_en") ?? name) });
  revalidatePath("/", "layout");
}

export async function deleteSection(f: FormData) {
  const db = await ctx();
  await db.from("sn_sections").delete().eq("id", String(f.get("id")));
  revalidatePath("/", "layout");
}

/* ───────── banners ───────── */
export async function saveBanner(_: unknown, f: FormData): Promise<{ error?: string; ok?: boolean }> {
  const db = await ctx();
  const id = str(f, "id");
  try {
    const title = str(f, "title");
    if (!title) return { error: "العنوان مطلوب" };
    const img = await upload(db, f.get("image"), "banners");
    const tr = (k: string) => ({ [k]: str(f, k), [`${k}_en`]: str(f, `${k}_en`), [`${k}_ru`]: str(f, `${k}_ru`), [`${k}_he`]: str(f, `${k}_he`) });
    const imageField: { image_url?: string | null } = img ? { image_url: img } : f.get("remove_image") === "on" ? { image_url: null } : {};
    const row: Record<string, unknown> = { ...tr("title"), title, ...tr("accent"), ...tr("subtitle"), ...tr("cta"), kicker: str(f, "kicker"), link: str(f, "link"), sort: num(f, "sort") ?? 0, active: f.get("active") === "on", ...imageField };
    const { error } = id ? await db.from("sn_banners").update(row).eq("id", id) : await db.from("sn_banners").insert(row);
    if (error) return { error: error.message };
  } catch (e) {
    return { error: (e as Error).message };
  }
  revalidatePath("/", "layout");
  return { ok: true };
}

export async function deleteBanner(f: FormData) {
  const db = await ctx();
  await db.from("sn_banners").delete().eq("id", String(f.get("id")));
  revalidatePath("/", "layout");
}

/* ───────── orders & quotes ───────── */
export async function setOrderStatus(f: FormData) {
  const db = await ctx();
  await db.from("sn_orders").update({ status: String(f.get("status")) }).eq("id", String(f.get("id")));
  revalidatePath("/admin", "layout");
}

export async function priceQuote(_: unknown, f: FormData): Promise<{ error?: string; ok?: boolean }> {
  const db = await ctx();
  const id = String(f.get("id"));
  const prices: { id: string; price: number }[] = [];
  for (const [k, v] of f.entries()) {
    if (!k.startsWith("price_")) continue;
    const n = Number(String(v).trim());
    if (String(v).trim() === "" || !Number.isFinite(n) || n < 0) return { error: "أدخل سعر جملة صحيح لكل صنف" };
    prices.push({ id: k.slice(6), price: n });
  }
  const { error } = await db.rpc("sn_price_quote", { p_quote: id, p_prices: prices, p_note: str(f, "note") ?? "", p_days: num(f, "days") ?? 7 });
  if (error) return { error: error.message.includes("missing") ? "أدخل سعر جملة لكل صنف" : "تعذّر حفظ العرض" };
  revalidatePath("/admin", "layout");
  revalidatePath("/account");
  return { ok: true };
}

export async function rejectQuote(f: FormData) {
  const db = await ctx();
  await db.from("sn_quotes").update({ status: "rejected", admin_note: str(f, "note") }).eq("id", String(f.get("id")));
  revalidatePath("/admin", "layout");
}

/* ───────── settings ───────── */
export async function saveSettings(_: unknown, f: FormData): Promise<{ ok?: boolean; error?: string }> {
  const db = await ctx();
  const rows = [...f.entries()].filter(([k]) => k.startsWith("s_")).map(([k, v]) => ({ key: k.slice(2), value: String(v).trim() }));
  const { error } = await db.from("sn_settings").upsert(rows);
  if (error) return { error: error.message };
  revalidatePath("/", "layout");
  return { ok: true };
}

/** Re-prices every imported product from the supplier price × the dollar rate in settings (rounded up). */
export async function repriceFromSupplier(f: FormData) {
  const db = await ctx();
  const rate = Number(f.get("rate"));
  const markup = Number(f.get("markup") || 0);
  if (!(rate > 0)) return;
  const { data } = await db.from("sn_products").select("id, source_price").not("source_price", "is", null);
  for (const r of data ?? []) {
    await db.from("sn_products").update({ price: Math.ceil(Number(r.source_price) * rate * (1 + markup / 100)) }).eq("id", r.id);
  }
  await db.from("sn_settings").upsert([{ key: "usd_rate", value: String(rate) }, { key: "markup", value: String(markup) }]);
  revalidatePath("/", "layout");
}

export async function addAdmin(f: FormData) {
  const db = await ctx();
  const email = str(f, "email");
  if (email) await db.from("sn_admins").insert({ email: email.toLowerCase(), full_name: str(f, "full_name") });
  revalidatePath("/admin/settings");
}

/* ───────── offers ───────── */
export async function saveOffer(_: unknown, f: FormData): Promise<{ error?: string; ok?: boolean }> {
  const db = await ctx();
  const id = str(f, "id");
  try {
    const title = str(f, "title");
    const percent = num(f, "percent");
    const scope = String(f.get("scope") ?? "products");
    if (!title) return { error: "اسم العرض مطلوب" };
    if (!percent || percent <= 0 || percent > 90) return { error: "نسبة الخصم بين 1% و 90%" };
    if (!["products", "brand", "department"].includes(scope)) return { error: "نوع العرض غير صحيح" };
    const brand_id = scope === "brand" ? str(f, "brand_id") : null;
    const department_id = scope === "department" ? str(f, "department_id") : null;
    const products = scope === "products" ? f.getAll("product_ids").map(String).filter(Boolean) : [];
    if (scope === "brand" && !brand_id) return { error: "اختر الماركة" };
    if (scope === "department" && !department_id) return { error: "اختر القسم" };
    if (scope === "products" && products.length === 0) return { error: "اختر منتجاً واحداً على الأقل" };
    const day = (k: string) => { const v = str(f, k); return v ? new Date(`${v}T00:00:00+02:00`).toISOString() : null; };
    const starts_at = day("starts_at");
    const endDay = str(f, "ends_at");
    const ends_at = endDay ? new Date(`${endDay}T23:59:59+02:00`).toISOString() : null;
    if (starts_at && ends_at && ends_at <= starts_at) return { error: "تاريخ النهاية قبل البداية" };
    const row = { title, title_en: str(f, "title_en"), percent, scope, brand_id, department_id, starts_at, ends_at, active: f.get("active") === "on" };
    let offerId = id;
    if (id) {
      const { error } = await db.from("sn_offers").update(row).eq("id", id);
      if (error) return { error: error.message };
    } else {
      const { data, error } = await db.from("sn_offers").insert(row).select("id").single();
      if (error) return { error: error.message };
      offerId = data.id;
    }
    await db.from("sn_offer_products").delete().eq("offer_id", offerId!);
    if (products.length) {
      const { error } = await db.from("sn_offer_products").insert(products.map((product_id) => ({ offer_id: offerId, product_id })));
      if (error) return { error: error.message };
    }
  } catch (e) {
    return { error: (e as Error).message };
  }
  revalidatePath("/", "layout");
  return { ok: true };
}

export async function toggleOffer(f: FormData) {
  const db = await ctx();
  await db.from("sn_offers").update({ active: f.get("active") === "1" }).eq("id", String(f.get("id")));
  revalidatePath("/", "layout");
}

export async function deleteOffer(f: FormData) {
  const db = await ctx();
  await db.from("sn_offers").delete().eq("id", String(f.get("id")));
  revalidatePath("/", "layout");
}

/* ───────── hero stage products ───────── */
export async function saveHeroProducts(_: unknown, f: FormData): Promise<{ error?: string; ok?: boolean }> {
  const db = await ctx();
  try {
    const rows: { key: string; value: string }[] = [];
    for (const n of [1, 2, 3]) {
      rows.push({ key: `hero_p${n}_product`, value: str(f, `p${n}_product`) ?? "" });
      const img = await upload(db, f.get(`p${n}_image`), "hero");
      if (img) rows.push({ key: `hero_p${n}_image`, value: img });
      else if (f.get(`p${n}_remove`) === "on") rows.push({ key: `hero_p${n}_image`, value: "" });
    }
    const { error } = await db.from("sn_settings").upsert(rows);
    if (error) return { error: error.message };
  } catch (e) {
    return { error: (e as Error).message };
  }
  revalidatePath("/", "layout");
  return { ok: true };
}

/* ───────── courses & services ───────── */
export async function saveProgram(_: unknown, f: FormData): Promise<{ error?: string; ok?: boolean }> {
  const db = await ctx();
  const id = str(f, "id");
  try {
    const title = str(f, "title");
    if (!title) return { error: "العنوان مطلوب" };
    const kind = f.get("kind") === "service" ? "service" : "course";
    const img = await upload(db, f.get("image"), "programs");
    const imageField: { image_url?: string | null } = img ? { image_url: img } : f.get("remove_image") === "on" ? { image_url: null } : {};
    const tr = (k: string) => ({ [`${k}_en`]: str(f, `${k}_en`), [`${k}_ru`]: str(f, `${k}_ru`), [`${k}_he`]: str(f, `${k}_he`) });
    const row: Record<string, unknown> = {
      kind, title, ...tr("title"), description: str(f, "description"), ...tr("description"),
      date_label: str(f, "date_label"), price: num(f, "price"), sort: num(f, "sort") ?? 0,
      announce: f.get("announce") === "on", active: f.get("active") === "on", ...imageField,
    };
    const { error } = id ? await db.from("sn_programs").update(row).eq("id", id) : await db.from("sn_programs").insert(row);
    if (error) return { error: error.message };
  } catch (e) {
    return { error: (e as Error).message };
  }
  revalidatePath("/", "layout");
  return { ok: true };
}

export async function deleteProgram(f: FormData) {
  const db = await ctx();
  await db.from("sn_programs").delete().eq("id", String(f.get("id")));
  revalidatePath("/", "layout");
}
