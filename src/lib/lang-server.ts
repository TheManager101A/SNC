import { cookies } from "next/headers";
import { cache } from "react";
import { isLang, t as tr, type Lang, type TKey } from "./i18n";

export const getLang = cache(async (): Promise<Lang> => {
  const v = (await cookies()).get("lang")?.value;
  return isLang(v) ? v : "ar";
});

export const getTheme = cache(async (): Promise<"dark" | "light"> => ((await cookies()).get("theme")?.value === "light" ? "light" : "dark"));

export async function getT() {
  const lang = await getLang();
  return { lang, T: (k: TKey) => tr(lang, k) };
}
