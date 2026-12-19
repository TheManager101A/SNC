export type Socials = { instagram?: string; facebook?: string; tiktok?: string };

const ICONS: Record<keyof Socials, React.ReactNode> = {
  instagram: (
    <>
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
    </>
  ),
  facebook: <path d="M14 8h3V4h-3a4 4 0 0 0-4 4v3H7v4h3v6h4v-6h3l1-4h-4V8.5a.5.5 0 0 1 .5-.5Z" />,
  tiktok: <path d="M14 3v11.5a3.5 3.5 0 1 1-3.5-3.5M14 3c.5 2.6 2.4 4.5 5 4.8" />,
};
const LABEL: Record<keyof Socials, string> = { instagram: "Instagram", facebook: "Facebook", tiktok: "TikTok" };

/** Instagram / Facebook / TikTok buttons for the links saved in the admin settings. */
export function SocialLinks({ s, size = "md", className = "" }: { s: Socials; size?: "sm" | "md"; className?: string }) {
  const keys = (Object.keys(ICONS) as (keyof Socials)[]).filter((k) => s[k]);
  if (!keys.length) return null;
  const box = size === "sm" ? "h-9 w-9" : "h-11 w-11";
  return (
    <div className={`flex items-center gap-2 ${className}`}>
      {keys.map((k) => (
        <a key={k} href={s[k]} target="_blank" rel="noreferrer" aria-label={LABEL[k]} title={LABEL[k]} className={`grid ${box} place-items-center rounded-full border border-line-2 text-cream transition-all duration-300 hover:-translate-y-0.5 hover:border-gold hover:bg-gold hover:text-ink`}>
          <svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">{ICONS[k]}</svg>
        </a>
      ))}
    </div>
  );
}
