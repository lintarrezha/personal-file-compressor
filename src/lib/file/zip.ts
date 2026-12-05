import { Zip, ZipPassThrough } from "fflate";
import type { DownloadableFile } from "@/lib/file/download";

// Membuat satu file ZIP dari beberapa hasil kompresi.
// - Memakai mode "simpan" (tanpa kompresi ulang): JPG, WEBP, dan PDF sudah
//   terkompresi, jadi ZIP cepat dan tidak membebani CPU.
// - File dimasukkan satu per satu, sehingga memori yang dipakai kira-kira
//   sebesar total hasil ditambah satu file, bukan dua kali lipat.
// - Semuanya terjadi di browser. Tidak ada file yang dikirim ke mana pun.

// Menghapus karakter yang tidak boleh ada di nama file dalam ZIP
// (tanda / dan \ akan dianggap folder oleh program ZIP).
function cleanEntryName(name: string): string {
  const cleaned = name.replace(/[\\/\u0000-\u001f]/g, "_").trim();
  return cleaned === "" ? "file" : cleaned;
}

// Nama kembar diberi nomor: "a.jpg", "a (2).jpg", "a (3).jpg".
// Perbandingan tidak membedakan huruf besar/kecil, seperti di Windows dan macOS.
export function uniqueZipNames(names: readonly string[]): string[] {
  const used = new Set<string>();
  return names.map((original) => {
    const name = cleanEntryName(original);
    const dot = name.lastIndexOf(".");
    const stem = dot > 0 ? name.slice(0, dot) : name;
    const extension = dot > 0 ? name.slice(dot) : "";

    let candidate = name;
    let counter = 2;
    while (used.has(candidate.toLowerCase())) {
      candidate = `${stem} (${counter})${extension}`;
      counter += 1;
    }
    used.add(candidate.toLowerCase());
    return candidate;
  });
}

// Contoh: privy-20261204-1530.zip (memakai jam di perangkat Anda).
export function zipFileName(date: Date = new Date()): string {
  const pad = (value: number) => String(value).padStart(2, "0");
  const day = `${date.getFullYear()}${pad(date.getMonth() + 1)}${pad(date.getDate())}`;
  const time = `${pad(date.getHours())}${pad(date.getMinutes())}`;
  return `privy-${day}-${time}.zip`;
}

export function createZip(files: readonly DownloadableFile[]): Promise<Blob> {
  return new Promise<Blob>((resolve, reject) => {
    const parts: BlobPart[] = [];
    const zip = new Zip((error, chunk, final) => {
      if (error) {
        reject(error);
        return;
      }
      parts.push(chunk as BlobPart);
      if (final) resolve(new Blob(parts, { type: "application/zip" }));
    });

    const names = uniqueZipNames(files.map((file) => file.fileName));

    void (async () => {
      try {
        for (let index = 0; index < files.length; index++) {
          const entry = new ZipPassThrough(names[index]);
          zip.add(entry);
          const bytes = new Uint8Array(await files[index].blob.arrayBuffer());
          entry.push(bytes, true);
        }
        zip.end();
      } catch (error) {
        zip.terminate();
        reject(error);
      }
    })();
  });
}
