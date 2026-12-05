import type { ImagePreferences } from "@/types/image";
import type { PdfPreferences } from "@/types/pdf";

export type ThemePreference = "light" | "dark" | "system";

// Bahasa antarmuka: "id" = Bahasa Indonesia (bawaan), "en" = English.
export type Language = "id" | "en";

export interface Preferences {
  theme: ThemePreference;
  language: Language;
  image: ImagePreferences;
  pdf: PdfPreferences;
}
