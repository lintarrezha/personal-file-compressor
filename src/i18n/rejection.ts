import type { Messages } from "@/i18n/messages/id";
import type { RejectedFile } from "@/types/file";
import type { Language } from "@/types/settings";

// Menggabungkan daftar dengan kata penghubung sesuai bahasa,
// misalnya "JPG, PNG, atau PDF" (ID) dan "JPG, PNG, or PDF" (EN).
function joinList(items: string[], language: Language): string {
  const locale = language === "id" ? "id-ID" : "en";
  return new Intl.ListFormat(locale, { style: "long", type: "disjunction" }).format(items);
}

// Menulis alasan penolakan file dalam bahasa aktif.
// Jika data pendukung tidak ada, dipakai teks Inggris bawaan agar tidak kosong.
export function describeRejection(
  file: RejectedFile,
  t: Messages,
  language: Language,
): string {
  const reasons = t.upload.reasons;
  const params = file.params;

  switch (file.code) {
    case "unsupported-type":
      return params?.formats
        ? reasons.unsupportedType(joinList(params.formats, language))
        : file.message;
    case "too-large":
      return params?.limit ? reasons.tooLarge(params.limit) : file.message;
    case "invalid-content":
      return params?.ext ? reasons.invalidContent(params.ext) : file.message;
    case "limit-reached":
      return params?.limit ? reasons.limitReached(params.limit) : file.message;
    case "empty":
      return reasons.empty;
    case "unreadable":
      return reasons.unreadable;
    case "duplicate":
      return reasons.duplicate;
  }
}
