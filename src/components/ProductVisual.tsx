/* eslint-disable @next/next/no-img-element */

const BODIES = [
  ["linear-gradient(100deg,#DCE6EA,#FFFFFF 45%,#B9C7CD)", "#3F5560"],
  ["linear-gradient(100deg,#2B2420,#57493C 45%,#2B2420)", "#C9A96E"],
  ["linear-gradient(100deg,#EFE6D6,#FFFFFF 45%,#D9CDB8)", "#5A4B3A"],
  ["linear-gradient(100deg,#3B1F24,#7A3E49 45%,#3B1F24)", "#E6CFA0"],
  ["linear-gradient(100deg,#1C2329,#3E4A52 45%,#1C2329)", "#C9A96E"],
  ["linear-gradient(100deg,#B08F57,#E6CFA0 45%,#8C7552)", "#2B2420"],
];
const SHAPES = [
  [62, 140],
  [104, 74],
  [58, 160],
  [66, 140],
  [96, 70],
  [54, 150],
];

function hash(s: string) {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
  return Math.abs(h);
}

/** Product photo, or an elegant drawn bottle when the product has no photo yet. */
export function ProductVisual({
  name,
  image,
  seed,
  label,
  scale = 1,
}: {
  name: string;
  image: string | null;
  seed: string;
  label?: string | null;
  scale?: number;
}) {
  if (image)
    return (
      <span className="absolute inset-[5%] overflow-hidden rounded-[18%_18%_18%_18%/14%] bg-[radial-gradient(circle_at_50%_40%,#FFFFFF,#EFE6D6_85%)]">
        <img src={image} alt={name} loading="lazy" className="h-full w-full object-contain p-[9%] mix-blend-multiply transition-transform duration-700 group-hover:scale-105" />
      </span>
    );
  const h = hash(seed);
  const [body, ink] = BODIES[h % BODIES.length];
  const [w, ht] = SHAPES[(h >> 3) % SHAPES.length];
  return (
    <div className="flex flex-col items-center transition-transform duration-700 group-hover:-translate-y-2" style={{ transform: `scale(${scale})` }} aria-hidden="true">
      <div style={{ width: Math.max(22, w * 0.36), height: 20, borderRadius: 5, background: "linear-gradient(90deg,#8C7552,#E6CFA0,#8C7552)" }} />
      <div
        style={{ width: w, height: ht, borderRadius: 14, background: body, color: ink, boxShadow: "0 30px 50px -20px rgba(0,0,0,.7)" }}
        className="grid place-items-center px-1 text-center font-serif text-[10.5px] tracking-[.2em]"
      >
        {(label ?? "").slice(0, 12).toUpperCase()}
      </div>
    </div>
  );
}
