"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { SITE } from "@/config/site";
import { useLanguage } from "@/hooks/use-language";
import type { Messages } from "@/i18n";

// Halaman yang judul tab-nya mengikuti bahasa (kunci di t.pages).
const ROUTE_TITLES: Record<string, keyof Messages["pages"]> = {
  "/image": "image",
  "/pdf/compress": "pdfCompress",
  "/pdf/merge": "pdfMerge",
  "/guide": "guide",
  "/history": "history",
  "/settings": "settings",
};

// Tidak menampilkan apa pun. Tugasnya:
// 1. Menyamakan atribut lang pada <html> dengan bahasa yang dipilih.
// 2. Menampilkan kembali halaman yang disembunyikan sebentar oleh script di
//    layout.tsx (hanya untuk pengguna English, supaya teks Indonesia tidak
//    sempat berkedip sebelum bahasa tersimpan terbaca).
// 3. Menyesuaikan judul tab browser dengan bahasa. Judul bawaan dari Next.js
//    dibuat di server dalam bahasa Inggris, jadi diganti di sini dan dijaga
//    agar tidak ditimpa kembali.
export function LanguageSync() {
  const { language, t } = useLanguage();
  const pathname = usePathname();

  const pageKey = ROUTE_TITLES[pathname];
  const title = pageKey
    ? `${t.pages[pageKey].title} · ${SITE.name}`
    : pathname === "/"
      ? t.common.siteTitle
      : null; // halaman lain (misalnya 404) dibiarkan apa adanya

  useEffect(() => {
    document.documentElement.lang = language;
    const frame = requestAnimationFrame(() => {
      document.documentElement.style.visibility = "";
    });
    return () => cancelAnimationFrame(frame);
  }, [language]);

  useEffect(() => {
    if (!title) return;
    const apply = () => {
      if (document.title !== title) document.title = title;
    };
    apply();
    // Jika Next.js menulis ulang judul saat berpindah halaman, kembalikan.
    const observer = new MutationObserver(apply);
    observer.observe(document.head, {
      childList: true,
      subtree: true,
      characterData: true,
    });
    return () => observer.disconnect();
  }, [title]);

  return null;
}
