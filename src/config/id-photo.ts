import type {
  CropState,
  IdPhotoBackground,
  IdPhotoFormat,
  IdPhotoSizeKey,
} from "@/types/id-photo";

// Ukuran pas foto dalam sentimeter.
export const ID_PHOTO_SIZES: Record<
  IdPhotoSizeKey,
  { widthCm: number; heightCm: number }
> = {
  "3x4": { widthCm: 3, heightCm: 4 },
  "4x6": { widthCm: 4, heightCm: 6 },
};

export const ID_PHOTO_SIZE_KEYS: readonly IdPhotoSizeKey[] = ["3x4", "4x6"];

// Hasil dibuat dalam piksel pada 300 DPI (standar cetak foto).
// 3 cm = 3 / 2.54 inci × 300 = sekitar 354 piksel.
export const ID_PHOTO_DPI = 300;
export const CM_PER_INCH = 2.54;

// Batas zoom (1 = 100%).
export const MIN_ZOOM = 1;
export const MAX_ZOOM = 4;
export const ZOOM_KEY_STEP = 0.1; // tombol + dan - di keyboard
export const MOVE_KEY_STEP = 0.05; // tombol panah: 5% dari lebar potongan

// Kualitas JPG (0 sampai 1). Tinggi, karena pas foto untuk dicetak.
export const ID_PHOTO_JPG_QUALITY = 0.95;

// Posisi awal: potongan terbesar, di tengah foto.
export const DEFAULT_CROP: CropState = { zoom: 1, centerX: 0.5, centerY: 0.5 };

export const ID_PHOTO_FORMAT_OPTIONS: readonly {
  value: IdPhotoFormat;
  label: string;
}[] = [
  { value: "png", label: "PNG" },
  { value: "jpg", label: "JPG" },
];

// Warna latar. Di tahap ini hanya ditampilkan (belum bisa dipilih).
// "null" artinya latar foto tidak diubah.
export const ID_PHOTO_BACKGROUNDS: readonly {
  value: IdPhotoBackground;
  hex: string | null;
}[] = [
  { value: "default", hex: null },
  { value: "red", hex: "#cc0000" },
  { value: "blue", hex: "#0055d4" },
  { value: "white", hex: "#ffffff" },
];
