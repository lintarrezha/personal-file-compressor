import { DEFAULT_PREFERENCES } from "@/config/preferences";
import { PREFERENCES_KEY } from "@/config/storage";
import { createLocalStore } from "@/lib/storage/local-store";
import type { Preferences } from "@/types/settings";

// Returns `value` only if it is one of the allowed options.
function pick<T extends string>(
  value: unknown,
  allowed: readonly T[],
  fallback: T,
): T {
  return allowed.includes(value as T) ? (value as T) : fallback;
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

// Checks stored data and fills any missing or invalid field with a default.
function parsePreferences(raw: unknown): Preferences {
  const d = DEFAULT_PREFERENCES;
  if (!isObject(raw)) return d;
  const image = isObject(raw.image) ? raw.image : {};
  const pdf = isObject(raw.pdf) ? raw.pdf : {};

  const quality =
    typeof image.quality === "number"
      ? Math.min(100, Math.max(1, Math.round(image.quality)))
      : d.image.quality;

  return {
    theme: pick(raw.theme, ["light", "dark", "system"], d.theme),
    language: pick(raw.language, ["id", "en"], d.language),
    image: {
      quality,
      outputFormat: pick(
        image.outputFormat,
        ["original", "jpeg", "png", "webp"],
        d.image.outputFormat,
      ),
      resize: pick(
        image.resize,
        ["original", "2560", "1920", "1280"],
        d.image.resize,
      ),
    },
    pdf: {
      mode: pick(pdf.mode, ["preserve", "visual"], d.pdf.mode),
      level: pick(pdf.level, ["low", "medium", "high"], d.pdf.level),
      visualDpi: pick(
        pdf.visualDpi,
        ["72", "100", "150", "200"],
        d.pdf.visualDpi,
      ),
    },
  };
}

export const preferencesStore = createLocalStore<Preferences>(
  PREFERENCES_KEY,
  parsePreferences,
  DEFAULT_PREFERENCES,
);
