import type { Messages } from "@/i18n/messages/id";

// Pesan yang dibuat di lib/ dan worker (error, catatan hasil, label progres)
// tidak boleh berupa kalimat tetap, karena bahasa dipilih di layar.
// Jadi pesan disimpan sebagai KODE, misalnya msg("pdfPassword"), dan baru
// diterjemahkan saat ditampilkan dengan translateMessage(pesan, t).
//
// Bentuk teks yang disimpan:
//   "@pdfPassword"                     kode tanpa data
//   '@progressRendering["3","12"]'     kode dengan data (disimpan sebagai JSON)
// Beberapa pesan boleh digabung dengan baris baru ("\n").
// Teks biasa (misalnya pesan dari library lain) ditampilkan apa adanya.

export type MessageCode = keyof Messages["messages"];

export function msg(code: MessageCode, ...params: (string | number)[]): string {
  return params.length === 0
    ? `@${code}`
    : `@${code}${JSON.stringify(params.map(String))}`;
}

const TOKEN = /^@([A-Za-z]+)(\[[\s\S]*\])?$/;

function translateOne(raw: string, t: Messages): string {
  const match = TOKEN.exec(raw);
  if (!match) return raw;

  const entry = (t.messages as Record<string, unknown>)[match[1]];
  if (typeof entry === "string") return entry;
  if (typeof entry !== "function") return raw; // kode tidak dikenal

  let params: string[] = [];
  if (match[2]) {
    try {
      params = JSON.parse(match[2]) as string[];
    } catch {
      return raw;
    }
  }
  // Data yang berupa kode pesan juga diterjemahkan (pesan di dalam pesan).
  const translated = params.map((param) => translateOne(param, t));
  return (entry as (...args: string[]) => string)(...translated);
}

export function translateMessage(
  raw: string | null | undefined,
  t: Messages,
): string {
  if (!raw) return "";
  return raw
    .split("\n")
    .map((part) => translateOne(part, t))
    .join(" ");
}
