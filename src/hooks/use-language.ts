"use client";

import { useCallback } from "react";
import { DICTIONARIES } from "@/i18n";
import { usePreferences } from "@/hooks/use-preferences";
import type { Language } from "@/types/settings";

// Memberi komponen kamus bahasa aktif.
//   const { t, language, setLanguage } = useLanguage();
//   <h1>{t.pages.history.title}</h1>
// Pilihan bahasa disimpan di preferensi (localStorage), sama seperti tema.
export function useLanguage() {
  const { preferences, update } = usePreferences();
  const language = preferences.language;

  const setLanguage = useCallback(
    (next: Language) => update({ language: next }),
    [update],
  );

  return { language, t: DICTIONARIES[language], setLanguage };
}
