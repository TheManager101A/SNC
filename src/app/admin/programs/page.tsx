/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { deleteProgram, saveProgram } from "@/app/admin/actions";
import { ConfirmButton } from "@/components/admin/Confirm";
import { EntityForm } from "@/components/admin/EntityForm";
import { Card, Chip, PageHead, inp, lbl } from "@/components/admin/ui";
import { money } from "@/lib/format";
import { createServerSupabase } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

type P = { id: string; kind: "course" | "service"; title: string; description: string | null; image_url: string | null; date_label: string | null; price: number | null; announce: boolean; sort: number; active: boolean; [k: string]: string | number | boolean | null };

const LANGS = [
  { k: "en", t: "English", dir: "ltr" },
  { k: "ru", t: "Русский", dir: "ltr" },
  { k: "he", t: "עברית", dir: "rtl" },
] as const;

function Fields({ p, kind }: { p?: P; kind: "course" | "service" }) {
  const isCourse = (p?.kind ?? kind) === "course";
  return (
    <>
      {p && <input type="hidden" name="id" value={p.id} />}
      <input type="hidden" name="kind" value={p?.kind ?? kind} />
      <label className={lbl}>{isCourse ? "اسم الدورة" : "اسم الخدمة"} *<input name="title" required defaultValue={p?.title} placeholder={isCourse ? "دورة الجل والأظافر المتقدمة" : "صيانة أجهزة الليزر"} className={inp} /></label>
      <label className={lbl}>الوصف<textarea name="description" rows={3} defaultValue={p?.description ?? ""} placeholder="ماذا يتعلّم المتدرّب / ماذا تشمل الخدمة" className={`${inp} h-auto py-2.5`} /></label>
      <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_120px_100px]">
        <label className={lbl}>{isCourse ? "الموعد (اختياري)" : "المدة / التوفر (اختياري)"}<input name="date_label" defaultValue={p?.date_label ?? ""} placeholder={isCourse ? "يبدأ 15 كانون الثاني" : "خلال 48 ساعة"} className={inp} /></label>
        <label className={lbl}>السعر ₪<input name="price" type="number" min={0} step="1" defaultValue={p?.price ?? ""} placeholder="—" className={`${inp} text-center`} /></label>
        <label className={lbl}>الترتيب<input name="sort" type="number" min={0} defaultValue={p?.sort ?? 0} className={`${inp} text-center`} /></label>
      </div>
      <p className="-mt-1 text-xs text-[#8E857A]">اترك السعر فارغاً لإخفائه، أو اكتب 0 ليظهر «مجاناً».</p>
      <details className="rounded-2xl border border-[#EFE6D6] p-3">
        <summary className="cursor-pointer text-sm font-bold text-[#6B5D4B]">الترجمات (إنجليزي، روسي، عبري)</summary>
        <div className="mt-3 grid gap-4">
          {LANGS.map((l) => (
            <div key={l.k} className="grid gap-2" dir={l.dir}>
              <p className="text-xs font-bold text-[#8E857A]">{l.t}</p>
              <input name={`title_${l.k}`} defaultValue={(p?.[`title_${l.k}`] as string) ?? ""} placeholder="Title" aria-label={`العنوان ${l.t}`} className={inp} />
              <textarea name={`description_${l.k}`} rows={2} defaultValue={(p?.[`description_${l.k}`] as string) ?? ""} placeholder="Description" aria-label={`الوصف ${l.t}`} className={`${inp} h-auto py-2`} />
            </div>
          ))}
        </div>
      </details>
      <div className="flex flex-wrap items-center gap-4">
        {p?.image_url && <img src={p.image_url} alt="" className="h-16 w-24 rounded-xl object-cover" />}
        <label className={`${lbl} flex-1`}>صورة (اختياري)<input type="file" name="image" accept="image/*" className="text-sm" /></label>
        {p?.image_url && <label className="flex items-center gap-2 text-sm text-[#9B2C2C]"><input type="checkbox" name="remove_image" /> إزالة الصورة</label>}
      </div>
      <div className="flex flex-wrap gap-5 rounded-2xl bg-[#FBF8F2] p-3">
        <label className="flex items-center gap-2 text-sm font-bold"><input type="checkbox" name="announce" defaultChecked={p?.announce ?? false} /> 📣 إعلان: {isCourse ? "دورة جديدة" : "خدمة جديدة"} (يظهر بارزاً أعلى الصفحة وفي الواجهة الرئيسية)</label>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="active" defaultChecked={p?.active ?? true} /> ظاهر في الموقع</label>
      </div>
    </>
  );
}

export default async function ProgramsAdmin({ searchParams }: { searchParams: Promise<{ k?: string }> }) {
  const kind = (await searchParams).k === "service" ? "service" : "course";
  const db = await createServerSupabase();
  const { data } = await db.from("sn_programs").select("*").order("announce", { ascending: false }).order("sort").order("created_at", { ascending: false });
  const all = (data ?? []) as P[];
  const list = all.filter((p) => p.kind === kind);
  const tab = (k: "course" | "service", t: string) => (
    <Link href={`/admin/programs?k=${k}`} className={`flex h-11 items-center gap-2 rounded-full px-5 text-sm font-bold ${kind === k ? "bg-[#1F1A16] text-[#F6F0E4]" : "bg-white text-[#1F1A16] hover:bg-[#F6F0E4]"}`}>
      {t} <span className="opacity-60">{all.filter((p) => p.kind === k).length}</span>
    </Link>
  );
  return (
    <>
      <PageHead eyebrow="TRAINING & SERVICES" title="الدورات والخدمات" />
      <p className="mb-5 max-w-3xl text-sm text-[#6B5D4B]">كل ما تضيفه هنا يظهر في صفحتي «الدورات» و«الخدمات» في المتجر. فعّل «إعلان» لتعلن عن دورة أو خدمة جديدة: تظهر ببنر بارز أعلى صفحتها وبشريط في الواجهة الرئيسية.</p>
      <div className="mb-5 flex flex-wrap gap-2">{tab("course", "الدورات")}{tab("service", "الخدمات")}</div>
      <div className="grid items-start gap-5 xl:grid-cols-[1fr_1.3fr]">
        <Card>
          <h2 className="mb-4 font-display text-xl">{kind === "course" ? "دورة جديدة" : "خدمة جديدة"}</h2>
          <EntityForm key={kind} action={saveProgram} submit={kind === "course" ? "إضافة الدورة" : "إضافة الخدمة"} reset><Fields kind={kind} /></EntityForm>
        </Card>
        <div className="grid gap-3">
          {list.length === 0 && <Card><p className="text-sm text-[#6B5D4B]">لا يوجد شيء بعد.</p></Card>}
          {list.map((p) => (
            <details key={p.id} className="overflow-hidden rounded-3xl bg-white">
              <summary className="flex cursor-pointer list-none items-center gap-4 p-4">
                <span className="grid h-14 w-20 shrink-0 place-items-center overflow-hidden rounded-xl bg-[#F6F0E4] font-serif text-lg text-gold-3">{p.image_url ? <img src={p.image_url} alt="" className="h-full w-full object-cover" /> : p.kind === "course" ? "CLASS" : "CARE"}</span>
                <span className="min-w-0 flex-1">
                  <b>{p.title}</b>
                  <span className="block truncate text-sm text-[#6B5D4B]">{[p.date_label, p.price != null ? (Number(p.price) === 0 ? "مجاناً" : money(p.price)) : null].filter(Boolean).join(" · ") || p.description}</span>
                </span>
                {p.announce && <Chip tone="gold">إعلان</Chip>}
                {!p.active && <Chip>مخفي</Chip>}
                <span className="text-sm text-[#6B5D4B]">تعديل</span>
              </summary>
              <div className="border-t border-[#EFE6D6] p-5">
                <EntityForm action={saveProgram} submit="حفظ"><Fields p={p} kind={kind} /></EntityForm>
                <form action={deleteProgram} className="mt-3"><input type="hidden" name="id" value={p.id} /><ConfirmButton message={`حذف «${p.title}»؟`} className="text-sm text-[#9B2C2C]">حذف</ConfirmButton></form>
              </div>
            </details>
          ))}
        </div>
      </div>
    </>
  );
}
