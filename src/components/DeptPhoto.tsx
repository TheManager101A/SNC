/* eslint-disable @next/next/no-img-element */
/** Department photo set from the admin; fades into the card colour so the title stays readable. */
export function DeptPhoto({ src }: { src?: string | null }) {
  if (!src) return null;
  return (
    <>
      <img src={src} alt="" aria-hidden="true" className="absolute inset-0 h-full w-full object-cover transition-transform duration-[1200ms] group-hover:scale-[1.06]" />
      <span aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(to_top,var(--color-coal)_8%,color-mix(in_srgb,var(--color-coal)_70%,transparent)_42%,transparent_78%)]" />
    </>
  );
}
