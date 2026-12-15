// Perhitungan dan penggambaran potongan pas foto.
// Dipakai oleh pratinjau di layar DAN oleh ekspor file, jadi yang terlihat di
// pratinjau sama persis dengan file yang diunduh.
import {
  CM_PER_INCH,
  ID_PHOTO_DPI,
  ID_PHOTO_SIZES,
  MAX_ZOOM,
  MIN_ZOOM,
} from "@/config/id-photo";
import type { CropRect, CropState, IdPhotoSizeKey } from "@/types/id-photo";

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

// Ukuran hasil dalam piksel. Contoh: 3x4 -> 354 × 472 px.
export function getOutputPixels(sizeKey: IdPhotoSizeKey): {
  width: number;
  height: number;
} {
  const { widthCm, heightCm } = ID_PHOTO_SIZES[sizeKey];
  return {
    width: Math.round((widthCm / CM_PER_INCH) * ID_PHOTO_DPI),
    height: Math.round((heightCm / CM_PER_INCH) * ID_PHOTO_DPI),
  };
}

// Perbandingan lebar : tinggi. 3x4 -> 0.75, 4x6 -> 0.666...
export function getAspect(sizeKey: IdPhotoSizeKey): number {
  const { widthCm, heightCm } = ID_PHOTO_SIZES[sizeKey];
  return widthCm / heightCm;
}

// Menghitung bagian foto asli yang dipotong.
// Pada zoom 1, potongan adalah persegi panjang terbesar (dengan perbandingan
// yang diminta) yang masih muat di dalam foto. Zoom 2 memperkecilnya jadi
// setengah, dan seterusnya. Potongan tidak pernah keluar dari foto.
export function getCropRect(
  imageWidth: number,
  imageHeight: number,
  aspect: number,
  crop: CropState,
): CropRect {
  const zoom = clamp(crop.zoom, MIN_ZOOM, MAX_ZOOM);
  const baseWidth = Math.min(imageWidth, imageHeight * aspect);
  const baseHeight = baseWidth / aspect;
  const sw = baseWidth / zoom;
  const sh = baseHeight / zoom;
  const sx = clamp(crop.centerX * imageWidth - sw / 2, 0, Math.max(0, imageWidth - sw));
  const sy = clamp(crop.centerY * imageHeight - sh / 2, 0, Math.max(0, imageHeight - sh));
  return { sx, sy, sw, sh };
}

// Merapikan posisi: zoom dibatasi, dan titik tengah digeser jika potongan
// akan keluar dari foto. Dengan begitu tidak ada "zona mati" saat foto digeser.
export function normalizeCrop(
  imageWidth: number,
  imageHeight: number,
  aspect: number,
  crop: CropState,
): CropState {
  const zoom = clamp(crop.zoom, MIN_ZOOM, MAX_ZOOM);
  const rect = getCropRect(imageWidth, imageHeight, aspect, { ...crop, zoom });
  return {
    zoom,
    centerX: (rect.sx + rect.sw / 2) / imageWidth,
    centerY: (rect.sy + rect.sh / 2) / imageHeight,
  };
}

// Menggambar potongan ke kanvas yang ukurannya sudah sesuai.
// fill: warna isian di belakang foto (null = dibiarkan transparan).
export function drawIdPhoto(
  context: CanvasRenderingContext2D,
  image: CanvasImageSource,
  rect: CropRect,
  outputWidth: number,
  outputHeight: number,
  fill: string | null,
): void {
  context.clearRect(0, 0, outputWidth, outputHeight);
  if (fill !== null) {
    context.fillStyle = fill;
    context.fillRect(0, 0, outputWidth, outputHeight);
  }
  context.imageSmoothingEnabled = true;
  context.imageSmoothingQuality = "high";
  context.drawImage(
    image,
    rect.sx,
    rect.sy,
    rect.sw,
    rect.sh,
    0,
    0,
    outputWidth,
    outputHeight,
  );
}
