import type { Metadata, Viewport } from "next";
import { GeistMono } from "geist/font/mono";
import { GeistSans } from "geist/font/sans";
import "./globals.css";
import { AppShell } from "@/components/layout/app-shell";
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
// It only reads the saved theme from localStorage.
const themeScript = `(function(){try{var p=JSON.parse(localStorage.getItem("${PREFERENCES_KEY}")||"{}");var t=p.theme||"light";var d=t==="dark"||(t==="system"&&window.matchMedia("(prefers-color-scheme: dark)").matches);if(d){document.documentElement.classList.add("dark");}document.documentElement.style.colorScheme=d?"dark":"light";}catch(e){}})();`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // suppressHydrationWarning: the script above may add the "dark" class.
    <html
      lang="en"
      suppressHydrationWarning
      className={`${GeistSans.variable} ${GeistMono.variable} h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="min-h-full">
        <ThemeSync />
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
