import type { ImagePreferences } from "@/types/image";
import type { PdfPreferences } from "@/types/pdf";

export type ThemePreference = "light" | "dark" | "system";

export interface Preferences {
  theme: ThemePreference;
  image: ImagePreferences;
  pdf: PdfPreferences;
}
