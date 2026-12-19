import { MONOGRAM_D } from "./monogram-path";

/** The SNC monogram, drawn stroke-first then filled in gold. */
export function Monogram({ className = "", label = "شعار ستار نيشن" }: { className?: string; label?: string }) {
  return (
    <svg className={`mono ${className}`} role="img" aria-label={label} viewBox="60 22 64 78">
      <path d={MONOGRAM_D} />
    </svg>
  );
}
