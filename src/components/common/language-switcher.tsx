"use client";

import { Languages } from "lucide-react";
import { LANGUAGES } from "@/i18n";
import { useLanguage } from "@/hooks/use-language";
import { cn } from "@/lib/utils/cn";

// Pemilih bahasa kecil (ID | EN) di bagian bawah sidebar.
// Dipakai di sidebar desktop dan drawer mobile karena keduanya memakai SidebarNav.
export function LanguageSwitcher() {
  const { language, setLanguage, t } = useLanguage();

  return (
    <div className="flex items-center gap-2">
      <Languages className="size-3.5 shrink-0" aria-hidden="true" />
      <div
        role="radiogroup"
        aria-label={t.language.label}
        className="inline-flex rounded-control bg-background/60 p-0.5"
      >
        {LANGUAGES.map((code) => {
          const selected = code === language;
          return (
            <button
              key={code}
              type="button"
              role="radio"
              aria-checked={selected}
              aria-label={t.language[code]}
              lang={code}
              onClick={() => setLanguage(code)}
              className={cn(
                "cursor-pointer rounded-md px-2.5 py-1 text-xs font-medium uppercase transition-colors",
                selected
                  ? "bg-background text-foreground shadow-card"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              {code}
            </button>
          );
        })}
      </div>
    </div>
  );
}
