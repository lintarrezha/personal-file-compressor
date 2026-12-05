// Memeriksa fungsi ZIP (src/lib/file/zip.ts) tanpa membuka browser.
//
// Cara menjalankan (dari root project):
//   node --experimental-strip-types scripts/check-zip.mjs
//
// Script membuat ZIP dari data uji, membukanya kembali dengan fflate, lalu
// memastikan jumlah file, nama file, dan isi tiap file sama persis.
// Perlu Node.js 22.6 atau lebih baru (agar bisa membaca file .ts).
import assert from "node:assert/strict";
import { unzipSync } from "fflate";
import { createZip, uniqueZipNames, zipFileName } from "../src/lib/file/zip.ts";

function bytesOf(length, seed) {
  const bytes = new Uint8Array(length);
  for (let index = 0; index < length; index++) bytes[index] = (index * 31 + seed) % 256;
  return bytes;
}

let passed = 0;
function check(label, run) {
  run();
  passed += 1;
  console.log(`OK    ${label}`);
}

// 1. Nama kembar diberi nomor, tanpa membedakan huruf besar/kecil.
check("nama kembar diberi nomor", () => {
  assert.deepEqual(
    uniqueZipNames(["a.jpg", "A.JPG", "a.jpg", "b", "b"]),
    ["a.jpg", "A (2).JPG", "a (3).jpg", "b", "b (2)"],
  );
});

// 2. Tanda / dan \ tidak boleh membuat folder di dalam ZIP.
check("karakter folder diganti", () => {
  assert.deepEqual(uniqueZipNames(["x/y\\z.pdf", "   "]), ["x_y_z.pdf", "file"]);
});

// 3. Nama file ZIP memakai pola tanggal dan jam.
check("nama file ZIP", () => {
  assert.equal(zipFileName(new Date(2026, 11, 4, 9, 5)), "privy-20261204-0905.zip");
});

// 4. ZIP bisa dibuka lagi dan isinya sama persis.
const sources = [
  { fileName: "foto.jpg", data: bytesOf(5000, 1) },
  { fileName: "foto.jpg", data: bytesOf(3000, 2) }, // nama kembar
  { fileName: "laporan akhir.pdf", data: bytesOf(120_000, 3) },
  { fileName: "gambar-ü-日本.webp", data: bytesOf(777, 4) }, // nama bukan ASCII
  { fileName: "kosong.png", data: new Uint8Array(0) },
];
const blob = await createZip(
  sources.map((source) => ({ blob: new Blob([source.data]), fileName: source.fileName })),
);
assert.equal(blob.type, "application/zip");
const unzipped = unzipSync(new Uint8Array(await blob.arrayBuffer()));
const expectedNames = [
  "foto.jpg",
  "foto (2).jpg",
  "laporan akhir.pdf",
  "gambar-ü-日本.webp",
  "kosong.png",
];
check("jumlah dan nama file di dalam ZIP", () => {
  assert.deepEqual(Object.keys(unzipped).sort(), [...expectedNames].sort());
});
check("isi setiap file sama persis", () => {
  expectedNames.forEach((name, index) => {
    assert.deepEqual(unzipped[name], sources[index].data, name);
  });
});

// 5. ZIP kosong tetap menghasilkan file ZIP yang sah.
const empty = await createZip([]);
const emptyContents = unzipSync(new Uint8Array(await empty.arrayBuffer()));
check("ZIP tanpa file", () => {
  assert.deepEqual(emptyContents, {});
});

console.log(`\nSemua ${passed} pemeriksaan ZIP lolos.`);
