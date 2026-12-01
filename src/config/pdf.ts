import type { PdfLevel } from "@/types/pdf";

// Where PDF.js files are served from (copied by scripts/copy-pdfjs-assets.mjs).
export const PDFJS_BASE = "/pdfjs";

// What each compression level means.
// - quality: JPEG quality (0-1) used for recompressed or rendered pictures
// - maxImageEdge: longest side (pixels) allowed for a picture inside the PDF
export const PDF_LEVELS: Record<PdfLevel, { quality: number; maxImageEdge: number }> = {
  low: { quality: 0.85, maxImageEdge: 4000 },
  medium: { quality: 0.72, maxImageEdge: 2800 },
  high: { quality: 0.55, maxImageEdge: 2000 },
};

// Pictures smaller than this are not worth recompressing.
export const MIN_IMAGE_BYTES = 20 * 1024;
// A recompressed picture must be at least this much smaller to be used.
export const MIN_IMAGE_SAVING = 0.05;

// Safety limits for Visual compression (memory).
export const MAX_VISUAL_PAGES = 200;
export const MAX_VISUAL_PIXELS = 25_000_000; // per page

// Width (pixels) of the small first-page thumbnail.
export const THUMBNAIL_WIDTH = 240;
