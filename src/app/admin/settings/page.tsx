import { addAdmin, saveSettings } from "@/app/admin/actions";
import { EntityForm } from "@/components/admin/EntityForm";
import { Card, PageHead, btnLine, inp, lbl } from "@/components/admin/ui";
import { createServerSupabase } from "@/lib/supabase/server";

const FIELDS: [string, string, boolean?][] = [
  ["delivery_westbank", "رسوم التوصيل — الضفة (₪)"],
  ["delivery_jerusalem", "رسوم التوصيل — القدس (₪)"],
  ["delivery_48", "رسوم التوصيل — الداخل (₪)"],
  ["whatsapp", "رقم الواتساب", true],
  ["phone", "رقم الهاتف", true],
  ["address", "العنوان"],
  ["instagram", "رابط إنستغرام", true],
  ["facebook", "رابط فيسبوك", true],
  ["tiktok", "رابط تيك توك", true],
];

export default async function SettingsAdmin() {
  const db = await createServerSupabase();
  const [{ data }, { data: admins }] = await Promise.all([db.from("sn_settings").select("key, value"), db.from("sn_admins").select("email, full_name, active")]);
  const s = Object.fromEntries((data ?? []).map((r) => [r.key, r.value ?? ""]));
  return (
    <>
      <PageHead eyebrow="SETTINGS" title="الإعدادات" />
      <div className="grid items-start gap-5 xl:grid-cols-[1.4fr_1fr]">
        <Card>
          <EntityForm action={saveSettings} submit="حفظ الإعدادات">
            <div className="grid gap-3 sm:grid-cols-2">
              {FIELDS.map(([k, t, ltr]) => (
                <label key={k} className={lbl}>{t}<input name={`s_${k}`} defaultValue={s[k] ?? ""} dir={ltr ? "ltr" : undefined} className={inp} /></label>
              ))}
            </div>
            <label className={lbl}>نبذة «من نحن»<textarea name="s_about" rows={5} defaultValue={s.about ?? ""} className={`${inp} h-auto py-2.5`} /></label>
          </EntityForm>
        </Card>
        <Card>
          <h2 className="mb-3 font-display text-xl">حسابات الإدارة</h2>
          <ul className="mb-4 grid gap-2 text-sm">
            {(admins ?? []).map((a) => <li key={a.email} className="rounded-xl bg-[#FBF8F2] p-3" dir="ltr">{a.email}</li>)}
          </ul>
          <form action={addAdmin} className="grid gap-2">
            <label className={lbl}>إضافة بريد مدير جديد<input name="email" type="email" required dir="ltr" className={inp} /></label>
            <p className="text-xs text-[#6B5D4B]">صاحب البريد ينشئ حسابه من صفحة «حسابي» بنفس البريد فيدخل للوحة الإدارة.</p>
            <button className={btnLine}>إضافة</button>
          </form>
        </Card>
      </div>
    </>
  );
}
