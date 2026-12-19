export const money = (n: number | string | null | undefined) => {
  const v = Number(n ?? 0);
  return `${v.toLocaleString("en-US", { minimumFractionDigits: v % 1 ? 2 : 0, maximumFractionDigits: 2 })} ₪`;
};

export const dateAr = (d: string | Date) =>
  new Date(d).toLocaleString("ar-PS", { timeZone: "Asia/Jerusalem", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });

export const ORDER_STATUS: Record<string, string> = {
  new: "جديد",
  confirmed: "مؤكَّد",
  preparing: "قيد التجهيز",
  shipped: "تم الشحن",
  delivered: "تم التسليم",
  cancelled: "ملغي",
};

export const QUOTE_STATUS: Record<string, string> = {
  submitted: "بانتظار التسعير",
  priced: "وصل عرض السعر",
  accepted: "معتمد — تحوّل لطلب",
  rejected: "مرفوض",
  cancelled: "ملغي",
};

export const CITIES = [
  "رام الله والبيرة", "نابلس", "الخليل", "بيت لحم", "جنين", "طولكرم", "قلقيلية", "سلفيت", "طوباس", "أريحا", "القدس", "الداخل",
];

export function slugify(s: string) {
  const base = s
    .toLowerCase()
    .trim()
    .replace(/[^\p{L}\p{N}]+/gu, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
  return base || "item";
}
