import type { Language } from "@/types/settings";
import { en } from "./messages/en";
import { id, type Messages } from "./messages/id";

export type { Messages };

export const LANGUAGES: readonly Language[] = ["id", "en"];

export const DICTIONARIES: Record<Language, Messages> = { id, en };

// Mengubah daftar pilihan di src/config/preferences.ts (yang hanya berisi nilai)
// menjadi daftar dengan label sesuai bahasa aktif.
// Contoh: localizeOptions(THEME_OPTIONS, t.options.theme)
export function localizeOptions<T extends string>(
  options: readonly { value: T }[],
  labels: Record<T, string>,
): { value: T; label: string }[] {
  return options.map((option) => ({ value: option.value, label: labels[option.value] }));
}
