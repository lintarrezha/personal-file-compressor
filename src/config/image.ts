import type { ImagePreset } from "@/types/image";

// Quality (1-100) used by each preset. PNG ignores quality: it is lossless.
export const PRESET_QUALITY: Record<ImagePreset, number> = {
  balanced: 80,
  high: 92,
  smallest: 60,
};

// When the user sets a target file size, quality is searched inside this range.
// Below the minimum the picture usually looks clearly damaged (blocky text).
export const MIN_TARGET_QUALITY = 0.5;
export const MAX_TARGET_QUALITY = 0.92;
export const TARGET_SEARCH_STEPS = 6;

// If quality alone cannot reach the target, the picture may be made smaller.
// It is never shrunk below this size on its longest side, and we stop after a
// few tries so one image cannot take forever.
export const MIN_TARGET_EDGE = 600;
export const MAX_SHRINK_ATTEMPTS = 4;

export const MIN_TARGET_KB = 10;

// Delay between downloads in "Download all" (browsers may block a burst).
export const DOWNLOAD_GAP_MS = 400;

// The custom PNG optimizer needs the whole picture in memory (about 4 bytes per
// pixel, several times over). Above this size we keep the browser's own PNG.
export const MAX_OPTIMIZED_PNG_PIXELS = 40_000_000;
// Above this size only the three fastest PNG row filters are tried.
export const FAST_PNG_FILTER_PIXELS = 12_000_000;
