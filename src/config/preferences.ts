import type { Preferences } from "@/types/settings";

// Default values. Used on first launch and when preferences are cleared.
export const DEFAULT_PREFERENCES: Preferences = {
  theme: "light",
  language: "id", // Bahasa Indonesia dipakai saat pertama kali dibuka
  image: { quality: 80, outputFormat: "original", resize: "original" },
  pdf: { mode: "preserve", level: "medium", visualDpi: "150" },
};

// Option lists shared by the Settings page and the tool pages.
export const THEME_OPTIONS = [
  { value: "light", label: "Light" },
  { value: "dark", label: "Dark" },
  { value: "system", label: "System" },
] as const;

export const IMAGE_FORMAT_OPTIONS = [
  { value: "original", label: "Keep original format" },
  { value: "jpeg", label: "JPG" },
  { value: "png", label: "PNG" },
  { value: "webp", label: "WEBP" },
] as const;

export const IMAGE_RESIZE_OPTIONS = [
  { value: "original", label: "Keep original size" },
  { value: "2560", label: "Max 2560 px" },
  { value: "1920", label: "Max 1920 px" },
  { value: "1280", label: "Max 1280 px" },
] as const;

export const IMAGE_PRESET_OPTIONS = [
  { value: "balanced", label: "Balanced" },
  { value: "high", label: "High quality" },
  { value: "smallest", label: "Smallest size" },
] as const;

export const PDF_MODE_OPTIONS = [
  { value: "preserve", label: "Preserve content" },
  { value: "visual", label: "Visual compression" },
] as const;

export const PDF_LEVEL_OPTIONS = [
  { value: "low", label: "Low" },
  { value: "medium", label: "Medium" },
  { value: "high", label: "High" },
] as const;

export const PDF_DPI_OPTIONS = [
  { value: "72", label: "72 DPI (smallest)" },
  { value: "100", label: "100 DPI" },
  { value: "150", label: "150 DPI (balanced)" },
  { value: "200", label: "200 DPI (sharpest)" },
] as const;

export const VISUAL_COMPRESSION_WARNING =
  "Visual Compression may convert PDF pages into images. Selectable text, hyperlinks, forms, accessibility information, and other interactive document elements may not be preserved.";
