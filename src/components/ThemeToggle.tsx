"use client";
import { useEffect, useState } from "react";
import { useLang } from "./LangProvider";

/** Switches night / day mode; remembered in a cookie so the server renders the right theme. */
export function ThemeToggle({ className = "" }: { className?: string }) {
  const { lang } = useLang();
  const [theme, setTheme] = useState<"dark" | "light">("light");
  useEffect(() => setTheme(document.documentElement.dataset.theme === "dark" ? "dark" : "light"), []);
  const next = theme === "dark" ? "light" : "dark";
  const label = { ar: next === "light" ? "الوضع النهاري" : "الوضع الليلي", en: next === "light" ? "Day mode" : "Night mode", ru: next === "light" ? "Дневной режим" : "Ночной режим", he: next === "light" ? "מצב יום" : "מצב לילה" }[lang];
  const flip = () => {
    document.documentElement.dataset.theme = next;
    document.cookie = `theme=${next}; path=/; max-age=31536000; samesite=lax`;
    setTheme(next);
  };
  return (
    <button onClick={flip} aria-label={label} title={label} className={`group relative grid h-11 w-11 place-items-center overflow-hidden rounded-full border border-line-2 text-cream transition-colors hover:border-gold hover:text-gold ${className}`}>
      <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" className={`absolute transition-all duration-500 ${theme === "dark" ? "rotate-0 opacity-100" : "-rotate-90 scale-50 opacity-0"}`}>
        <path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z" />
      </svg>
      <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" className={`absolute transition-all duration-500 ${theme === "light" ? "rotate-0 opacity-100" : "rotate-90 scale-50 opacity-0"}`}>
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
      </svg>
    </button>
  );
}
