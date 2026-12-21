import Link from "next/link";

export function PageHead({ eyebrow, title, action }: { eyebrow: string; title: string; action?: { href: string; t: string } }) {
  return (
    <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
      <div>
        <p className="mb-1 font-serif text-sm tracking-[.3em] text-gold-3">{eyebrow}</p>
        <h1 className="font-display text-[34px] text-[#1F1A16]">{title}</h1>
      </div>
      {action && <Link href={action.href} className="btn-dark">{action.t}</Link>}
    </div>
  );
}

export function Card({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <div className={`rounded-3xl bg-white p-6 ${className}`}>{children}</div>;
}

export function Chip({ children, tone = "sand" }: { children: React.ReactNode; tone?: "gold" | "sand" | "dark" | "blue" | "red" }) {
  const t = { gold: "bg-gold text-ink", sand: "bg-[#EFE6D6] text-[#5A4B3A]", dark: "bg-ink text-gold", blue: "bg-[#E3EBEF] text-[#2F4450]", red: "bg-[#F4E1E1] text-[#7A2E2E]" }[tone];
  return <span className={`inline-flex rounded-full px-3 py-1 text-xs font-bold ${t}`}>{children}</span>;
}

export const quoteTone = (s: string) => (({ submitted: "gold", priced: "blue", accepted: "dark", rejected: "red", cancelled: "sand" }) as const)[s as "submitted"] ?? "sand";
export const orderTone = (s: string) => (({ new: "gold", confirmed: "blue", preparing: "sand", shipped: "blue", delivered: "dark", cancelled: "red" }) as const)[s as "new"] ?? "sand";

export const lbl = "grid gap-1.5 text-sm text-[#6B5D4B]";
export const inp = "h-11 w-full min-w-0 rounded-xl border border-[#D9CDB8] bg-[#FBF8F2] px-3 text-[#1F1A16] outline-none focus:border-gold";
export const btnGold = "inline-flex h-11 items-center justify-center rounded-full bg-gold px-6 font-bold text-ink hover:bg-gold-2 disabled:opacity-50";
export const btnLine = "inline-flex h-11 items-center justify-center rounded-full border border-[#D9CDB8] px-5 text-[#1F1A16] hover:border-gold";
