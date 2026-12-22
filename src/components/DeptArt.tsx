/** Small drawn still-life for each department (no photos needed). */
export function DeptArt({ slug }: { slug: string }) {
  const c = "absolute left-1/2 -translate-x-1/2 origin-top transition-transform duration-700 max-sm:!top-11 max-sm:scale-[.55] group-hover:-translate-y-3 group-hover:scale-105";
  switch (slug) {
    case "skin":
      return <div aria-hidden="true" className={`${c} top-24 h-[170px] w-[84px] rounded-2xl bg-[linear-gradient(100deg,#E9DCC6,#FFFFFF_45%,#CDBFA6)] shadow-[0_30px_60px_-20px_rgba(0,0,0,.8)]`} />;
    case "hair":
      return <div aria-hidden="true" className={`${c} top-20 h-[190px] w-[60px] rounded-[30px_30px_12px_12px] border border-taupe bg-[linear-gradient(100deg,#1F1A17,#5C4A3A_45%,#1F1A17)]`} />;
    case "nails":
      return (
        <div aria-hidden="true" className={`${c} top-28 flex gap-2.5`}>
          <span className="h-[110px] w-[34px] rounded-lg bg-[#9B4655]" />
          <span className="mt-4 h-[110px] w-[34px] rounded-lg bg-[#D9A6A0]" />
          <span className="h-[110px] w-[34px] rounded-lg bg-gold" />
        </div>
      );
    case "lashes":
      return (
        <svg aria-hidden="true" className={`${c} top-28`} width="150" height="90" viewBox="0 0 150 90" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" color="var(--color-gold-2)">
          <path d="M10 60 Q75 10 140 60" />
          {Array.from({ length: 11 }).map((_, k) => {
            const x = 18 + k * 11.4;
            return <path key={k} d={`M${x} ${55 - Math.sin((k / 10) * Math.PI) * 26} l${(k - 5) * 1.6} -22`} />;
          })}
        </svg>
      );
    case "devices":
      return <div aria-hidden="true" className={`${c} top-24 h-[130px] w-[130px] rounded-full border-[10px] border-[#3E4A52] shadow-[inset_0_0_0_14px_#1A2024,0_0_50px_rgba(160,200,220,.15)]`} />;
    case "barber":
      return (
        <div aria-hidden="true" className={`${c} top-20 flex flex-col items-center`}>
          <span className="flex h-4 w-[70px] items-end justify-between rounded-t-md bg-[linear-gradient(90deg,#8c7552,#e6cfa0,#8c7552)] px-1">
            {Array.from({ length: 9 }).map((_, k) => <i key={k} className="block h-2.5 w-[3px] -translate-y-2 rounded-t-sm bg-[#d8c08f]" />)}
          </span>
          <span className="relative h-[170px] w-[78px] rounded-[14px_14px_34px_34px] bg-[linear-gradient(100deg,#151617,#4a4d50_45%,#151617)] shadow-[0_30px_60px_-20px_rgba(0,0,0,.8)]">
            <span className="absolute left-1/2 top-10 h-12 w-2.5 -translate-x-1/2 rounded-full bg-gold/80" />
            <span className="absolute bottom-6 left-1/2 h-2 w-10 -translate-x-1/2 rounded-full bg-[#2a2c2e]" />
          </span>
        </div>
      );
    case "salon":
      return <div aria-hidden="true" className={`${c} top-28 h-[90px] w-[140px] rounded-[50px_50px_14px_14px] bg-[linear-gradient(180deg,#6B5D4B,#2B2420)]`} />;
    default:
      return (
        <svg aria-hidden="true" className={`${c} top-24`} width="110" height="110" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth=".8">
          <path d="M12 2l2.4 6.9H22l-6 4.4 2.3 7L12 16l-6.3 4.3 2.3-7-6-4.4h7.6z" />
        </svg>
      );
  }
}
