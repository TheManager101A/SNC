import type { Lang } from "./i18n";
export type Tri = { ar: string; en: string; ru: string };
export const tri = (l: Lang, v: Tri) => v[l];
