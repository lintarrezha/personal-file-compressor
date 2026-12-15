// Ukuran potongan pas foto (dalam cm). "3x4" = 3 cm lebar × 4 cm tinggi.
export type IdPhotoSizeKey = "3x4" | "4x6";

// Format file hasil. PDF ditambahkan di tahap berikutnya.
export type IdPhotoFormat = "png" | "jpg";

// Pilihan di menu "Simpan sebagai". "default" = pakai format yang sama dengan
// foto asli (JPG tetap JPG, PNG tetap PNG).
export type IdPhotoFormatChoice = "default" | IdPhotoFormat;

// Pilihan warna latar. Penggantian warna latar dikerjakan di tahap berikutnya.
export type IdPhotoBackground = "default" | "red" | "blue" | "white";

// Posisi dan zoom potongan. Disimpan sebagai angka kecil supaya mudah dihitung:
// - zoom    : 1 = potongan terbesar yang muat di foto, 4 = diperbesar 4 kali
// - centerX : titik tengah potongan, 0 (kiri) sampai 1 (kanan) dari lebar foto
// - centerY : titik tengah potongan, 0 (atas) sampai 1 (bawah) dari tinggi foto
export interface CropState {
  zoom: number;
  centerX: number;
  centerY: number;
}

// Bagian foto asli yang diambil, dalam piksel foto asli.
export interface CropRect {
  sx: number; // kiri
  sy: number; // atas
  sw: number; // lebar
  sh: number; // tinggi
}
