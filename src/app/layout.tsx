import type { Metadata, Viewport } from "next";
import "@fontsource/tajawal/400.css";
import "@fontsource/tajawal/500.css";
import "@fontsource/tajawal/700.css";
import "@fontsource/el-messiri/500.css";
import "@fontsource/el-messiri/600.css";
import "@fontsource/el-messiri/700.css";
import "@fontsource/cormorant-garamond/400.css";
import "@fontsource/cormorant-garamond/500.css";
import "@fontsource/cormorant-garamond/600.css";
import "@fontsource/heebo/400.css";
import "@fontsource/heebo/500.css";
import "@fontsource/heebo/700.css";
import "./globals.css";
import { LangProvider } from "@/components/LangProvider";
import { RevealObserver } from "@/components/RevealObserver";
import { dirOf } from "@/lib/i18n";
import { getLang, getTheme } from "@/lib/lang-server";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://star-nation-cosmetics-the-manager-101-a.vercel.app"),
  title: { default: "Star Nation Cosmetics | ستار نيشن كوزمتكس", template: "%s | Star Nation Cosmetics" },
  description: "عناية احترافية بالبشرة والشعر والأظافر، أجهزة تجميل ومستلزمات صالونات من ماركات عالمية — للأفراد بأسعار المتجر وللتجّار بعروض أسعار جملة.",
  applicationName: "Star Nation Cosmetics",
  openGraph: { siteName: "Star Nation Cosmetics", type: "website", locale: "ar_PS" },
};

export const viewport: Viewport = { themeColor: "#0E0C0B", width: "device-width", initialScale: 1 };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const [lang, theme] = await Promise.all([getLang(), getTheme()]);
  return (
    <html lang={lang} dir={dirOf(lang)} data-theme={theme}>
      <body className="min-h-screen antialiased">
        <LangProvider lang={lang}>
          <RevealObserver />
          {children}
        </LangProvider>
      </body>
    </html>
  );
}
