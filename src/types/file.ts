export type FileKind = "image" | "pdf";

// A "workspace" is one page that owns a list of files.
export type Workspace = "image" | "pdf-compress" | "pdf-merge";

export type ProcessingStatus =
  | "idle"
  | "queued"
  | "processing"
  | "completed"
  | "failed"
  | "cancelled";

// The result of a real compression. Kept in memory only.
export interface FileOutput {
  blob: Blob;
  fileName: string;
  mimeType: string;
  formatLabel: string; // for example "JPG"
  width: number | null;
  height: number | null;
  note: string | null; // extra explanation shown to the user
  pageCount?: number | null; // PDF results only
  targetMet: boolean | null; // null when no target size was requested
}

export interface FileItem {
  id: string;
  file: File;
  name: string;
  type: string; // MIME type reported by the browser (can be empty)
  kind: FileKind;
  status: ProcessingStatus;
  originalPreview: string | null; // temporary Object URL (images only)
  outputPreview: string | null; // temporary Object URL of the result
  output: FileOutput | null;
  originalSize: number; // bytes
  outputSize: number | null;
  width: number | null; // images only, read locally
  height: number | null;
  pageCount: number | null; // PDFs only, read locally
  error: string | null;
}

export type RejectionCode =
  | "unsupported-type"
  | "empty"
  | "too-large"
  | "invalid-content"
  | "unreadable"
  | "duplicate"
  | "limit-reached";

export interface RejectedFile {
  name: string;
  code: RejectionCode;
  message: string;
}

export interface AddFilesResult {
  added: FileItem[];
  rejected: RejectedFile[];
}
