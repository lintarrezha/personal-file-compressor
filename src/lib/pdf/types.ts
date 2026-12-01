import type { PageImage, PreserveOptions, PreserveStats } from "@/lib/pdf/compressor";

// Messages between the page and the PDF worker.
export type PdfWorkerRequest =
  | { id: string; op: "preserve"; bytes: ArrayBuffer; options: PreserveOptions }
  | { id: string; op: "merge-start" }
  | { id: string; op: "merge-add"; bytes: ArrayBuffer }
  | { id: string; op: "merge-finish" }
  | {
      id: string;
      op: "assemble";
      pages: { jpeg: ArrayBuffer; width: number; height: number }[];
    };

export type PdfWorkerResponse =
  | { id: string; type: "progress"; done: number; total: number }
  | {
      id: string;
      type: "done";
      bytes: ArrayBuffer;
      pageCount: number;
      stats: PreserveStats | null;
    }
  | { id: string; type: "error"; code: "password" | "invalid" | "failed"; message: string };

export type { PageImage };

// A request without its id (the id is added when the message is sent).
export type PdfWorkerCall = PdfWorkerRequest extends infer R
  ? R extends { id: string }
    ? Omit<R, "id">
    : never
  : never;
