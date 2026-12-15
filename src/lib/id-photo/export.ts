// Membuat file pas foto (PNG atau JPG) dari foto yang sudah dipotong.
// Semuanya terjadi di browser. Tidak ada yang dikirim ke server.
import { ID_PHOTO_JPG_QUALITY } from "@/config/id-photo";
import {
  drawIdPhoto,
  getAspect,
  getCropRect,
  getOutputPixels,
} from "@/lib/id-photo/render";
import type {
  CropState,
  IdPhotoFormat,
  IdPhotoFormatChoice,
  IdPhotoSizeKey,
} from "@/types/id-photo";

const MIME_TYPES: Record<IdPhotoFormat, string> = {
  png: "image/png",
  jpg: "image/jpeg",
};

// Menentukan format file hasil dari pilihan pengguna.
// - Pilihan PNG atau JPG dipakai apa adanya.
// - "default": JPG tetap JPG dan PNG tetap PNG. Format lain (WEBP, AVIF) tidak
//   bisa disimpan ulang dengan andal oleh semua browser, jadi hasilnya PNG
//   (tanpa kehilangan kualitas). usedFallback = true memberi tahu layar agar
//   menampilkan catatan.
export function resolveIdPhotoFormat(
  choice: IdPhotoFormatChoice,
  originalMimeType: string,
): { format: IdPhotoFormat; usedFallback: boolean } {
  if (choice !== "default") return { format: choice, usedFallback: false };
  if (originalMimeType === "image/jpeg") return { format: "jpg", usedFallback: false };
  if (originalMimeType === "image/png") return { format: "png", usedFallback: false };
  return { format: "png", usedFallback: true };
}

// "foto.saya.jpeg" + 3x4 + png -> "foto.saya-pasfoto-3x4.png"
export function buildIdPhotoName(
  originalName: string,
  sizeKey: IdPhotoSizeKey,
  format: IdPhotoFormat,
): string {
  const dot = originalName.lastIndexOf(".");
  const stem = dot > 0 ? originalName.slice(0, dot) : originalName;
  return `${stem}-pasfoto-${sizeKey}.${format}`;
}

function canvasToBlob(
  canvas: HTMLCanvasElement,
  mimeType: string,
  quality?: number,
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error("Canvas gagal membuat file."))),
      mimeType,
      quality,
    );
  });
}

export interface IdPhotoExportInput {
  image: ImageBitmap;
  originalName: string;
  sizeKey: IdPhotoSizeKey;
  crop: CropState; // sudah dirapikan dengan normalizeCrop
  format: IdPhotoFormat;
}

export async function exportIdPhoto(
  input: IdPhotoExportInput,
): Promise<{ blob: Blob; fileName: string }> {
  const { image, originalName, sizeKey, crop, format } = input;
  const { width, height } = getOutputPixels(sizeKey);

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Browser ini tidak dapat membuat kanvas.");

  const rect = getCropRect(image.width, image.height, getAspect(sizeKey), crop);
  // JPG tidak mendukung transparansi, jadi area transparan diisi putih.
  // PNG dibiarkan apa adanya.
  drawIdPhoto(context, image, rect, width, height, format === "jpg" ? "#ffffff" : null);

  const blob = await canvasToBlob(
    canvas,
    MIME_TYPES[format],
    format === "jpg" ? ID_PHOTO_JPG_QUALITY : undefined,
  );
  return { blob, fileName: buildIdPhotoName(originalName, sizeKey, format) };
}
