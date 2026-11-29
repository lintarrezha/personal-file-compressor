// Small helpers that turn raw numbers and dates into readable text.

export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return "0 B";
  const units = ["B", "KB", "MB", "GB"];
  const index = Math.min(
    Math.floor(Math.log(bytes) / Math.log(1024)),
    units.length - 1,
  );
  const value = bytes / 1024 ** index;
  // Whole numbers for bytes, one decimal for everything else.
  return `${index === 0 ? value : value.toFixed(1)} ${units[index]}`;
}

// Returns e.g. "42%" or null when the output is not smaller than the original.
export function formatReduction(
  originalSize: number,
  outputSize: number | null,
): string | null {
  if (outputSize === null || originalSize <= 0) return null;
  const percent = Math.round((1 - outputSize / originalSize) * 100);
  return `${percent}%`;
}

export function formatDateTime(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return "Unknown date";
  return new Intl.DateTimeFormat("en", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

export function getExtension(fileName: string): string {
  const dot = fileName.lastIndexOf(".");
  if (dot === -1 || dot === fileName.length - 1) return "";
  return fileName.slice(dot + 1).toLowerCase();
}
