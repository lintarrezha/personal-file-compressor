import type { FileKind, Workspace } from "@/types/file";

const MB = 1024 * 1024;

// What each kind of file must look like to be accepted.
export const FILE_RULES: Record<
  FileKind,
  {
    label: string;
    extensions: readonly string[];
    mimeTypes: readonly string[];
    maxBytes: number;
  }
> = {
  image: {
    label: "Images",
    extensions: ["jpg", "jpeg", "png", "webp", "avif"],
    mimeTypes: ["image/jpeg", "image/png", "image/webp", "image/avif"],
    maxBytes: 50 * MB,
  },
  pdf: {
    label: "PDF documents",
    extensions: ["pdf"],
    mimeTypes: ["application/pdf"],
    maxBytes: 100 * MB,
  },
};

// Which kind of file each workspace (page) accepts.
export const WORKSPACE_KIND: Record<Workspace, FileKind> = {
  image: "image",
  "pdf-compress": "pdf",
  "pdf-merge": "pdf",
  "id-photo": "image",
};

// Safety limit so one page cannot hold an unlimited number of files in memory.
export const MAX_FILES_PER_WORKSPACE = 50;

// ZIP dibuat di memori browser. Di atas total ini, ZIP dinonaktifkan dan
// pengguna memakai "Unduh semua" (satu per satu).
export const MAX_ZIP_TOTAL_BYTES = 500 * 1024 * 1024;

// Value for the <input accept="..."> attribute.
export function getAcceptString(kind: FileKind): string {
  const rules = FILE_RULES[kind];
  return [
    ...rules.extensions.map((ext) => `.${ext}`),
    ...rules.mimeTypes,
  ].join(",");
}

export const ACCEPT_ALL = `${getAcceptString("image")},${getAcceptString("pdf")}`;
