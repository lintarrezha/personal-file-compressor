import type { HistoryRecord, HistoryTool } from "@/types/history";

// Statistik pemrosesan, dihitung dari catatan riwayat yang tersimpan di browser.
// Hanya angka (jumlah dan ukuran). Tidak ada data baru yang disimpan.
//
// Aturan penghitungan:
// - "Hemat" hanya dari kompresi yang selesai (gambar dan kompresi PDF).
// - File yang hasilnya tidak lebih kecil dihitung hemat 0, karena yang disimpan
//   pengguna adalah file aslinya (sama seperti tombol "Simpan yang asli").
// - Penggabungan PDF tidak pernah dihitung sebagai penghematan.
// - Catatan lama tanpa "tool" tidak bisa dibedakan antara kompresi dan
//   penggabungan, jadi tidak dihitung dalam penghematan.

export interface HistoryStats {
  recordCount: number;
  completedCount: number; // semua alat, termasuk catatan lama
  failedCount: number;
  completedByTool: Record<HistoryTool, number>;
  compressedCount: number; // kompresi selesai yang ikut dihitung
  originalBytes: number; // ukuran sebelum, hanya kompresi
  outputBytes: number; // ukuran sesudah, tidak pernah lebih besar dari sebelum
  savedBytes: number;
  reductionPercent: number | null; // rata-rata tertimbang; null jika belum ada kompresi
  legacyCompletedCount: number; // selesai, tetapi tanpa "tool"
}

export function computeHistoryStats(records: readonly HistoryRecord[]): HistoryStats {
  const stats: HistoryStats = {
    recordCount: records.length,
    completedCount: 0,
    failedCount: 0,
    completedByTool: { image: 0, "pdf-compress": 0, "pdf-merge": 0 },
    compressedCount: 0,
    originalBytes: 0,
    outputBytes: 0,
    savedBytes: 0,
    reductionPercent: null,
    legacyCompletedCount: 0,
  };

  for (const record of records) {
    if (record.status === "failed") stats.failedCount += 1;
    if (record.status !== "completed") continue;

    stats.completedCount += 1;
    if (record.tool === undefined) {
      stats.legacyCompletedCount += 1;
      continue;
    }
    stats.completedByTool[record.tool] += 1;

    const isCompression = record.tool === "image" || record.tool === "pdf-compress";
    if (!isCompression || record.outputSize === null) continue;

    const output = Math.min(record.outputSize, record.originalSize);
    stats.compressedCount += 1;
    stats.originalBytes += record.originalSize;
    stats.outputBytes += output;
    stats.savedBytes += record.originalSize - output;
  }

  if (stats.originalBytes > 0) {
    stats.reductionPercent = Math.round((stats.savedBytes / stats.originalBytes) * 100);
  }
  return stats;
}
