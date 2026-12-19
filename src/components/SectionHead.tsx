import Link from "next/link";

export function SectionHead({ eyebrow, title, more, side }: { eyebrow: string; title: string; more?: { href: string; t: string }; side?: string }) {
  return (
    <div className="reveal mb-9 flex flex-wrap items-end justify-between gap-5">
      <div>
        <p className="eyebrow mb-2.5">{eyebrow}</p>
        <h2 className="font-display text-4xl font-semibold md:text-[44px]">{title}</h2>
      </div>
      {side && <p className="max-w-sm leading-8 text-mute">{side}</p>}
      {more && (
        <Link href={more.href} className="text-gold transition-colors hover:text-gold-2">
          {more.t} <span aria-hidden="true" className="inline-block ltr:rotate-180">←</span>
        </Link>
      )}
    </div>
  );
}
