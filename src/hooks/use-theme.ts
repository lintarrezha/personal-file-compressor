"use client";

import { useEffect } from "react";
import { usePreferences } from "@/hooks/use-preferences";
import type { ThemePreference } from "@/types/settings";

// Adds or removes the "dark" class on <html> to match the saved preference.
// It also follows the operating system when the preference is "system".
export function useTheme() {
  const { preferences, update } = usePreferences();
  const theme = preferences.theme;

  useEffect(() => {
    const media = window.matchMedia("(prefers-color-scheme: dark)");

    function apply() {
      const dark = theme === "dark" || (theme === "system" && media.matches);
      document.documentElement.classList.toggle("dark", dark);
      document.documentElement.style.colorScheme = dark ? "dark" : "light";
    }

    apply();
    media.addEventListener("change", apply);
    return () => media.removeEventListener("change", apply);
  }, [theme]);

  return {
    theme,
    setTheme: (next: ThemePreference) => update({ theme: next }),
  };
}
