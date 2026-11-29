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

export interface FileItem {
  id: string;
  file: File;
  name: string;
  type: string; // MIME type reported by the browser (can be empty)
  kind: FileKind;
  status: ProcessingStatus;
  originalPreview: string | null; // temporary Object URL (images only)
  outputPreview: string | null; // filled in later phases
  originalSize: number; // bytes
  outputSize: number | null; // filled in later phases
  width: number | null; // images only, read locally
  height: number | null;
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
