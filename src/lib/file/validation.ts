import { FILE_RULES } from "@/config/files";
import { formatBytes, getExtension } from "@/lib/file/formatter";
import type { FileKind, RejectionCode, RejectionParams } from "@/types/file";

export type ValidationResult =
  | { ok: true }
  | { ok: false; code: RejectionCode; message: string; params?: RejectionParams };

// Decide the kind of a file from its extension. Returns null if unsupported.
export function detectKind(file: File): FileKind | null {
  const ext = getExtension(file.name);
  for (const kind of Object.keys(FILE_RULES) as FileKind[]) {
    if (FILE_RULES[kind].extensions.includes(ext)) return kind;
  }
  return null;
}

function fail(
  code: RejectionCode,
  message: string,
  params?: RejectionParams,
): ValidationResult {
  return { ok: false, code, message, params };
}

// Text found at a given position of the file header.
function textAt(bytes: Uint8Array, start: number, length: number): string {
  return String.fromCharCode(...bytes.slice(start, start + length));
}

// Checks the first bytes of the file ("magic numbers"). This catches files that
// were only renamed, for example a .txt file renamed to .jpg.
function hasValidSignature(ext: string, bytes: Uint8Array): boolean {
  if (ext === "jpg" || ext === "jpeg") {
    return bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  }
  if (ext === "png") {
    return (
      bytes[0] === 0x89 && textAt(bytes, 1, 3) === "PNG" // 89 50 4E 47
    );
  }
  if (ext === "webp") {
    return textAt(bytes, 0, 4) === "RIFF" && textAt(bytes, 8, 4) === "WEBP";
  }
  if (ext === "avif") {
    return textAt(bytes, 4, 4) === "ftyp";
  }
  if (ext === "pdf") {
    return textAt(bytes, 0, 5) === "%PDF-";
  }
  return false;
}

export async function validateFile(
  file: File,
  kind: FileKind,
): Promise<ValidationResult> {
  const rules = FILE_RULES[kind];
  const ext = getExtension(file.name);
  const formats = rules.extensions.map((e) => e.toUpperCase());
  const allowed = formats.join(", ");

  if (!rules.extensions.includes(ext)) {
    return fail("unsupported-type", `Unsupported file type. Use ${allowed}.`, { formats });
  }

  // Some systems report an empty type, so only reject when a type is present.
  if (file.type && !rules.mimeTypes.includes(file.type.toLowerCase())) {
    return fail("unsupported-type", `Unsupported file type. Use ${allowed}.`, { formats });
  }

  if (file.size === 0) {
    return fail("empty", "This file is empty.");
  }

  if (file.size > rules.maxBytes) {
    return fail(
      "too-large",
      `This file is larger than the ${formatBytes(rules.maxBytes)} limit.`,
      { limit: formatBytes(rules.maxBytes) },
    );
  }

  try {
    const header = new Uint8Array(await file.slice(0, 16).arrayBuffer());
    if (!hasValidSignature(ext, header)) {
      return fail(
        "invalid-content",
        `The content does not look like a real ${ext.toUpperCase()} file.`,
        { ext: ext.toUpperCase() },
      );
    }
  } catch {
    return fail("unreadable", "This file could not be read.");
  }

  return { ok: true };
}
