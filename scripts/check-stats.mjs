// Memeriksa perhitungan statistik (src/lib/stats.ts) tanpa membuka browser.
//
// Cara menjalankan (dari root project):
//   node --experimental-strip-types scripts/check-stats.mjs
//
// Perlu Node.js 22.6 atau lebih baru (agar bisa membaca file .ts).
import assert from "node:assert/strict";
import { computeHistoryStats } from "../src/lib/stats.ts";

let counter = 0;
function record(overrides) {
  counter += 1;
  return {
    id: `r${counter}`,
    fileName: `file${counter}`,
    format: "JPG",
    originalSize: 1000,
    outputSize: 400,
    processedAt: "2026-12-04T10:00:00.000Z",
    status: "completed",
    tool: "image",
    ...overrides,
  };
}

let passed = 0;
function check(label, run) {
  run();
  passed += 1;
  console.log(`OK    ${label}`);
}

check("riwayat kosong", () => {
  const stats = computeHistoryStats([]);
  assert.equal(stats.recordCount, 0);
  assert.equal(stats.savedBytes, 0);
  assert.equal(stats.reductionPercent, null);
});

check("kompresi dihitung hemat, tertimbang menurut ukuran", () => {
  const stats = computeHistoryStats([
    record({ originalSize: 1000, outputSize: 400 }), // hemat 600
    record({ originalSize: 3000, outputSize: 2000, tool: "pdf-compress" }), // hemat 1000
  ]);
  assert.equal(stats.savedBytes, 1600);
  assert.equal(stats.originalBytes, 4000);
  assert.equal(stats.outputBytes, 2400);
  assert.equal(stats.reductionPercent, 40);
  assert.deepEqual(stats.completedByTool, { image: 1, "pdf-compress": 1, "pdf-merge": 0 });
});

check("hasil lebih besar dihitung hemat 0", () => {
  const stats = computeHistoryStats([record({ originalSize: 1000, outputSize: 1500 })]);
  assert.equal(stats.savedBytes, 0);
  assert.equal(stats.outputBytes, 1000);
  assert.equal(stats.reductionPercent, 0);
});

check("penggabungan PDF tidak dihitung sebagai hemat", () => {
  const stats = computeHistoryStats([
    record({ tool: "pdf-merge", originalSize: 5000, outputSize: 4000 }),
  ]);
  assert.equal(stats.savedBytes, 0);
  assert.equal(stats.compressedCount, 0);
  assert.equal(stats.reductionPercent, null);
  assert.equal(stats.completedByTool["pdf-merge"], 1);
  assert.equal(stats.completedCount, 1);
});

check("gagal dan dibatalkan tidak dihitung hemat", () => {
  const stats = computeHistoryStats([
    record({ status: "failed", outputSize: null }),
    record({ status: "cancelled", outputSize: null }),
  ]);
  assert.equal(stats.failedCount, 1);
  assert.equal(stats.completedCount, 0);
  assert.equal(stats.savedBytes, 0);
});

check("catatan lama tanpa tool tidak masuk hitungan hemat", () => {
  const legacy = record({ originalSize: 1000, outputSize: 100 });
  delete legacy.tool;
  const stats = computeHistoryStats([legacy]);
  assert.equal(stats.completedCount, 1);
  assert.equal(stats.legacyCompletedCount, 1);
  assert.equal(stats.savedBytes, 0);
  assert.equal(stats.reductionPercent, null);
});

console.log(`\nSemua ${passed} pemeriksaan statistik lolos.`);
