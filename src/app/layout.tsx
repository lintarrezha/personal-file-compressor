import type { Metadata, Viewport } from "next";
import { GeistMono } from "geist/font/mono";
import { GeistSans } from "geist/font/sans";
import "./globals.css";
import { AppShell } from "@/components/layout/app-shell";
import { LanguageSync } from "@/components/layout/language-sync";
import { ThemeSync } from "@/components/layout/theme-sync";
import { PREFERENCES_KEY } from "@/config/storage";
import { SITE } from "@/config/site";

export const metadata: Metadata = {
  title: { default: SITE.fullName, template: `%s · ${SITE.name}` },
  description: SITE.description,
};

export const viewport: Viewport = {
  colorScheme: "light dark",
};

// Runs before the page is painted, so dark mode never flashes white.
// It only reads the saved settings from localStorage.
// Bahasa: halaman dirender dalam Bahasa Indonesia (bawaan). Jika pengguna
// memilih English, halaman disembunyikan sesaat sampai LanguageSync memulihkannya,
// supaya teks Indonesia tidak berkedip. Ada batas waktu 1,5 detik sebagai pengaman.
const themeScript = `(function(){try{var p=JSON.parse(localStorage.getItem("${PREFERENCES_KEY}")||"{}");var t=p.theme||"light";var d=t==="dark"||(t==="system"&&window.matchMedia("(prefers-color-scheme: dark)").matches);var h=document.documentElement;if(d){h.classList.add("dark");}h.style.colorScheme=d?"dark":"light";if(p.language==="en"){h.lang="en";h.style.visibility="hidden";setTimeout(function(){h.style.visibility="";},1500);}}catch(e){}})();`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // suppressHydrationWarning: the script above may add the "dark" class
    // and change the lang attribute.
    <html
      lang="id"
      suppressHydrationWarning
      className={`${GeistSans.variable} ${GeistMono.variable} h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="min-h-full">
        <ThemeSync />
        <LanguageSync />
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
