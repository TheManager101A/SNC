"use client";
import { useRouter } from "next/navigation";
import { createContext, useContext } from "react";
import { t as tr, type Lang, type TKey } from "@/lib/i18n";

const Ctx = createContext<Lang>("ar");

export function LangProvider({ lang, children }: { lang: Lang; children: React.ReactNode }) {
  return <Ctx.Provider value={lang}>{children}</Ctx.Provider>;
}

export function useLang() {
  const lang = useContext(Ctx);
  return { lang, T: (k: TKey) => tr(lang, k) };
}

export function useSetLang() {
  const router = useRouter();
  return (l: Lang) => {
    document.cookie = `lang=${l}; path=/; max-age=31536000; samesite=lax`;
    document.documentElement.lang = l;
    document.documentElement.dir = l === "ar" ? "rtl" : "ltr";
    router.refresh();
  };
}
