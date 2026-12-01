// The image compression engine. It runs inside a Web Worker (see
// src/workers/image.worker.ts) and, only if workers are not available, on the
// main thread. It uses nothing but browser APIs: the file never leaves the
// device.
//
// How it works:
//   1. createImageBitmap decodes the image (and applies EXIF rotation).
//   2. The picture is drawn onto a canvas, scaled down if requested.
//   3. The canvas is saved again as JPG / PNG / WEBP. Saving a canvas also
//      removes metadata such as EXIF and GPS location.

import {
  MAX_OPTIMIZED_PNG_PIXELS,
  MAX_SHRINK_ATTEMPTS,
  MAX_TARGET_QUALITY,
  MIN_TARGET_EDGE,
  MIN_TARGET_QUALITY,
  TARGET_SEARCH_STEPS,
} from "@/config/image";
import { MIME_TYPES, type OutputFormat } from "@/lib/image/formats";
import { encodePng } from "@/lib/image/png";

export interface CompressOptions {
  format: OutputFormat;
  quality: number; // 0.01 - 1, used by JPG and WEBP only
  maxEdge: number | null; // longest side in pixels, null = keep size
  targetBytes: number | null; // wanted file size for JPG and WEBP
  allowShrink: boolean; // may the picture get smaller to reach the target?
  sourceMayHaveAlpha: boolean; // true for PNG, WEBP and AVIF files
}

export interface CompressResult {
  blob: Blob;
  width: number;
  height: number;
  mimeType: string;
  targetMet: boolean | null; // null when no target size was requested
  shrunkForTarget: boolean; // true when dimensions were reduced for the target
}

// An error whose message is safe and helpful to show to the user.
export class CompressionError extends Error {}

type Context2D = OffscreenCanvasRenderingContext2D | CanvasRenderingContext2D;

interface Surface {
  ctx: Context2D;
  encode(mimeType: string, quality: number | undefined): Promise<Blob>;
}

// OffscreenCanvas works in workers. A normal canvas is the main-thread fallback.
function createSurface(width: number, height: number): Surface {
  if (typeof OffscreenCanvas !== "undefined") {
    const canvas = new OffscreenCanvas(width, height);
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new CompressionError("This browser cannot create a canvas.");
    return {
      ctx,
      encode: (type, quality) => canvas.convertToBlob({ type, quality }),
    };
  }

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new CompressionError("This browser cannot create a canvas.");
  return {
    ctx,
    encode: (type, quality) =>
      new Promise<Blob>((resolve, reject) => {
        canvas.toBlob(
          (blob) =>
            blob ? resolve(blob) : reject(new Error("Encoding failed.")),
          type,
          quality,
        );
      }),
  };
}

// Looks for any pixel that is not fully opaque. It reads the picture in
// strips so a huge image does not need a huge block of memory.
function hasTransparentPixels(
  ctx: Context2D,
  width: number,
  height: number,
): boolean {
  const STRIP_HEIGHT = 256;
  for (let y = 0; y < height; y += STRIP_HEIGHT) {
    const stripHeight = Math.min(STRIP_HEIGHT, height - y);
    const pixels = ctx.getImageData(0, y, width, stripHeight).data;
    for (let i = 3; i < pixels.length; i += 4) {
      if (pixels[i] < 255) return true; // every 4th byte is the alpha channel
    }
  }
  return false;
}

// Saves the canvas and checks that the browser really produced the format we
// asked for. (Browsers silently fall back to PNG for formats they cannot save.)
async function encodeAs(
  surface: Surface,
  format: OutputFormat,
  quality: number,
): Promise<Blob> {
  const mimeType = MIME_TYPES[format];
  const blob = await surface.encode(
    mimeType,
    format === "png" ? undefined : quality, // PNG is lossless: no quality
  );
  if (blob.type !== mimeType) {
    throw new CompressionError(
      `This browser cannot save ${format.toUpperCase()} files. Choose another output format.`,
    );
  }
  return blob;
}

// Lossless PNG: the browser's own PNG and our optimizer are both lossless, so
// we simply keep whichever file is smaller.
async function encodeSmallestPng(
  surface: Surface,
  width: number,
  height: number,
): Promise<Blob> {
  const browserPng = await encodeAs(surface, "png", 1);
  if (width * height > MAX_OPTIMIZED_PNG_PIXELS) return browserPng;
  try {
    const pixels = surface.ctx.getImageData(0, 0, width, height).data;
    const optimized = await encodePng(pixels, width, height);
    return optimized.length < browserPng.size
      ? new Blob([optimized as BlobPart], { type: MIME_TYPES.png })
      : browserPng;
  } catch {
    return browserPng; // for example not enough memory: keep the safe result
  }
}

// The quality floor already fits the target. Now raise the quality as far as
// the target allows (binary search: halve the range each step).
async function raiseQualityToTarget(
  surface: Surface,
  format: OutputFormat,
  targetBytes: number,
  atFloor: Blob,
): Promise<Blob> {
  const atMax = await encodeAs(surface, format, MAX_TARGET_QUALITY);
  if (atMax.size <= targetBytes) return atMax;

  let low = MIN_TARGET_QUALITY;
  let high = MAX_TARGET_QUALITY;
  let fitting = atFloor;
  for (let step = 0; step < TARGET_SEARCH_STEPS; step++) {
    const middle = (low + high) / 2;
    const attempt = await encodeAs(surface, format, middle);
    if (attempt.size <= targetBytes) {
      fitting = attempt;
      low = middle;
    } else {
      high = middle;
    }
  }
  return fitting;
}

interface Rendered {
  surface: Surface;
  width: number;
  height: number;
}

export async function compressImage(
  file: File,
  options: CompressOptions,
): Promise<CompressResult> {
  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file);
  } catch {
    throw new CompressionError(
      "This image could not be decoded. The file may be damaged, or this browser may not support the format.",
    );
  }

  // Draws the picture at a given scale (1 = original size).
  function render(scale: number): Rendered {
    const width = Math.max(1, Math.round(bitmap.width * scale));
    const height = Math.max(1, Math.round(bitmap.height * scale));
    const surface = createSurface(width, height);
    surface.ctx.imageSmoothingQuality = "high";
    surface.ctx.drawImage(bitmap, 0, 0, width, height);
    return { surface, width, height };
  }

  try {
    // Never enlarge: only scale down when the longest side is too long.
    const longestSide = Math.max(bitmap.width, bitmap.height);
    const baseScale =
      options.maxEdge !== null && longestSide > options.maxEdge
        ? options.maxEdge / longestSide
        : 1;
    const first = render(baseScale);

    // JPG cannot store transparency. We stop and explain instead of silently
    // turning transparent areas black or white.
    if (
      options.format === "jpeg" &&
      options.sourceMayHaveAlpha &&
      hasTransparentPixels(first.surface.ctx, first.width, first.height)
    ) {
      throw new CompressionError(
        "This image has transparent areas, and JPG cannot keep transparency. Choose PNG or WEBP instead.",
      );
    }

    if (options.format === "png") {
      const blob = await encodeSmallestPng(first.surface, first.width, first.height);
      return {
        blob,
        width: first.width,
        height: first.height,
        mimeType: blob.type,
        targetMet: null,
        shrunkForTarget: false,
      };
    }

    const targetBytes = options.targetBytes;
    if (targetBytes === null) {
      const blob = await encodeAs(first.surface, options.format, options.quality);
      return {
        blob,
        width: first.width,
        height: first.height,
        mimeType: blob.type,
        targetMet: null,
        shrunkForTarget: false,
      };
    }

    // ----- Target size (JPG and WEBP) -----
    // Step 1: encode at the lowest acceptable quality.
    let scale = baseScale;
    let current = first;
    let atFloor = await encodeAs(current.surface, options.format, MIN_TARGET_QUALITY);
    let shrunk = false;

    // Step 2: still too big? Make the picture smaller. Bytes grow roughly with
    // the number of pixels, so the side length is scaled by sqrt(ratio).
    for (
      let attempt = 0;
      atFloor.size > targetBytes && options.allowShrink && attempt < MAX_SHRINK_ATTEMPTS;
      attempt++
    ) {
      const ratio = Math.sqrt(targetBytes / atFloor.size) * 0.95; // 5% safety
      const nextScale = scale * Math.min(0.9, Math.max(0.3, ratio));
      if (longestSide * nextScale < MIN_TARGET_EDGE) break; // would be too small
      scale = nextScale;
      shrunk = true;
      current = render(scale);
      atFloor = await encodeAs(current.surface, options.format, MIN_TARGET_QUALITY);
    }

    // Step 3: not reachable. Report it and give the smallest result we made.
    if (atFloor.size > targetBytes) {
      return {
        blob: atFloor,
        width: current.width,
        height: current.height,
        mimeType: atFloor.type,
        targetMet: false,
        shrunkForTarget: shrunk,
      };
    }

    // Step 4: reachable. Use the best quality that still fits.
    const blob = await raiseQualityToTarget(
      current.surface,
      options.format,
      targetBytes,
      atFloor,
    );
    return {
      blob,
      width: current.width,
      height: current.height,
      mimeType: blob.type,
      targetMet: true,
      shrunkForTarget: shrunk,
    };
  } finally {
    bitmap.close(); // free the decoded pixels
  }
}
