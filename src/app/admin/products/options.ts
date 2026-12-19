import { createServerSupabase } from "@/lib/supabase/server";

export async function productOptions() {
  const db = await createServerSupabase();
  const [b, d, s] = await Promise.all([
    db.from("sn_brands").select("id, name").order("name"),
    db.from("sn_departments").select("id, name_ar").order("sort"),
    db.from("sn_sections").select("id, department_id, name_ar").order("sort"),
  ]);
  return {
    brands: (b.data ?? []).map((x) => ({ id: x.id, name: x.name })),
    depts: (d.data ?? []).map((x) => ({ id: x.id, name: x.name_ar })),
    sections: s.data ?? [],
  };
}
