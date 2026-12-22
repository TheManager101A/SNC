"use client";
import { useEffect, useRef, useState } from "react";
import { inp } from "./ui";

const norm = (s: string) => s.toLowerCase().replace(/[\s.\-_']/g, "").replace(/[أإآ]/g, "ا").replace(/ة/g, "ه").replace(/ى/g, "ي");

/** Filters its children marked with data-search / data-groups by a text box and a group select. */
export function ListFilter({ groups, placeholder, allLabel, children }: { groups: { id: string; name: string }[]; placeholder: string; allLabel: string; children: React.ReactNode }) {
  const [q, setQ] = useState("");
  const [g, setG] = useState("");
  const [shown, setShown] = useState<number | null>(null);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const items = box.current?.querySelectorAll<HTMLElement>("[data-search]") ?? [];
    const query = norm(q.trim());
    let n = 0;
    items.forEach((el) => {
      const ok = (!query || norm(el.dataset.search ?? "").includes(query)) && (!g || (el.dataset.groups ?? "").split(",").includes(g));
      el.hidden = !ok;
      if (ok) n++;
    });
    setShown(query || g ? n : null);
  }, [q, g]);
  return (
    <div className="grid gap-3">
      <div className="grid gap-2 rounded-3xl bg-white p-3 sm:grid-cols-[minmax(0,1fr)_200px]">
        <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={placeholder} className={inp} />
        <select value={g} onChange={(e) => setG(e.target.value)} className={inp}>
          <option value="">{allLabel}</option>
          {groups.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}
        </select>
        {shown !== null && <p className="px-1 text-sm text-[#6B5D4B] sm:col-span-2">{shown === 0 ? "لا توجد نتائج" : `${shown} نتيجة`}</p>}
      </div>
      <div ref={box} className="grid gap-3">{children}</div>
    </div>
  );
}
