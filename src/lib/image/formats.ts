import { getExtension } from "@/lib/file/formatter";
import type { ImageOutputFormat } from "@/types/image";

export type SourceFormat = "jpeg" | "png" | "webp" | "avif";
// Formats a browser canvas can save. AVIF is read-only for most browsers.
export type OutputFormat = "jpeg" | "png" | "webp";

export const MIME_TYPES: Record<OutputFormat, string> = {
  jpeg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
};

export function getSourceFormat(fileName: string): SourceFormat {
  const ext = getExtension(fileName);
  if (ext === "jpg" || ext === "jpeg") return "jpeg";
  if (ext === "png") return "png";
  if (ext === "webp") return "webp";
  return "avif";
}

export function formatLabel(format: OutputFormat): string {
  return format === "jpeg" ? "JPG" : format.toUpperCase();
}

// Decides the real output format. "original" keeps the format, except AVIF,
// which browsers cannot write: it becomes WEBP and the user is told.
export function resolveOutputFormat(
  source: SourceFormat,
  chosen: ImageOutputFormat,
): { format: OutputFormat; note: string | null } {
  if (chosen !== "original") return { format: chosen, note: null };
  if (source === "avif") {
    return {
      format: "webp",
      note: "Browsers cannot save AVIF files, so this image was saved as WEBP.",
    };
  }
  return { format: source, note: null };
}

// "holiday.photo.png" + jpeg -> "holiday.photo-compressed.jpg"
export function buildOutputName(
  originalName: string,
  format: OutputFormat,
): string {
  const dot = originalName.lastIndexOf(".");
  const stem = dot > 0 ? originalName.slice(0, dot) : originalName;
  const extension = format === "jpeg" ? "jpg" : format;
  return `${stem}-compressed.${extension}`;
}
