// Runs PDF compression for a batch of files, one file at a time.
//
// - Preserve content: the PDF engine runs in a Web Worker (pdf-lib).
// - Visual compression: PDF.js draws the pages, then a worker builds the PDF.
// - The worker is created when a batch starts and terminated when it ends.
// - Results stay in memory (fileStore). History gets metadata only.

import { PDF_LEVELS } from "@/config/pdf";
import { fileStore } from "@/lib/file/file-store";
import type { PreserveOptions, PreserveStats } from "@/lib/pdf/compressor";
import {
  RenderCancelledError,
  RenderLimitError,
  renderPagesToJpeg,
  type RenderedPage,
} from "@/lib/pdf/renderer";
import type { PdfWorkerCall, PdfWorkerResponse } from "@/lib/pdf/types";
import { addHistoryRecord } from "@/lib/storage/history";
import { makeId } from "@/lib/utils/id";
import type { FileItem } from "@/types/file";
import type { PdfSettings } from "@/types/pdf";

// ---------- batch state (read by the page through useSyncExternalStore) ----------

export interface PdfJobState {
  running: boolean;
  total: number; // files in this batch
  finished: number; // files done
  label: string | null; // for example "Rendering page 3 of 12"
  fraction: number; // 0-1 progress of the file being processed
}

export const IDLE_PDF_JOB: PdfJobState = {
  running: false,
  total: 0,
  finished: 0,
  label: null,
  fraction: 0,
};

let jobState: PdfJobState = IDLE_PDF_JOB;
const listeners = new Set<() => void>();

function setJobState(next: PdfJobState): void {
  jobState = next;
  listeners.forEach((listener) => listener());
}

export const pdfJob = {
  subscribe(listener: () => void): () => void {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },
  getSnapshot: (): PdfJobState => jobState,
};

// ---------- backend: a worker (or the main thread as a fallback) ----------

export class CancelledError extends Error {}
export class PdfJobError extends Error {}

interface BackendResult {
  bytes: ArrayBuffer;
  pageCount: number;
  stats: PreserveStats | null;
}

export interface Backend {
  // PDF Merger steps (one source file at a time)
  mergeStart(): Promise<void>;
  mergeAdd(bytes: ArrayBuffer): Promise<number>; // returns the pages added
  mergeFinish(): Promise<{ bytes: ArrayBuffer; pageCount: number }>;
  preserve(
    bytes: ArrayBuffer,
    options: PreserveOptions,
    onProgress: (done: number, total: number) => void,
  ): Promise<BackendResult>;
  assemble(
    pages: RenderedPage[],
    onProgress: (done: number, total: number) => void,
  ): Promise<BackendResult>;
  abort(): void;
  dispose(): void;
}

function createWorkerBackend(): Backend {
  const worker = new Worker(
    new URL("../../workers/pdf.worker.ts", import.meta.url),
    { type: "module" },
  );
  let pending: {
    id: string;
    resolve: (result: BackendResult) => void;
    reject: (error: Error) => void;
    onProgress: (done: number, total: number) => void;
  } | null = null;
  // Once the worker is stopped, a later call must fail at once. Without this,
  // a call made while a file was being read from disk would wait forever for
  // a worker that no longer exists.
  let aborted = false;

  worker.onmessage = (event: MessageEvent<PdfWorkerResponse>) => {
    const message = event.data;
    if (!pending || message.id !== pending.id) return;
    if (message.type === "progress") {
      pending.onProgress(message.done, message.total);
      return;
    }
    const current = pending;
    pending = null;
    if (message.type === "done") {
      current.resolve({
        bytes: message.bytes,
        pageCount: message.pageCount,
        stats: message.stats,
      });
    } else {
      current.reject(new PdfJobError(message.message));
    }
  };
  worker.onerror = () => {
    if (!pending) return;
    const current = pending;
    pending = null;
    current.reject(new PdfJobError("The PDF worker stopped unexpectedly."));
  };

  function call(
    request: PdfWorkerCall,
    transfer: Transferable[],
    onProgress: (done: number, total: number) => void,
  ): Promise<BackendResult> {
    if (aborted) return Promise.reject(new CancelledError());
    return new Promise((resolve, reject) => {
      const id = makeId();
      pending = { id, resolve, reject, onProgress };
      worker.postMessage({ ...request, id }, transfer);
    });
  }

  const noProgress = () => undefined;
  return {
    mergeStart: async () => {
      await call({ op: "merge-start" }, [], noProgress);
    },
    mergeAdd: async (bytes) =>
      (await call({ op: "merge-add", bytes }, [bytes], noProgress)).pageCount,
    mergeFinish: async () => {
      const result = await call({ op: "merge-finish" }, [], noProgress);
      return { bytes: result.bytes, pageCount: result.pageCount };
    },
    // The buffers are moved to the worker, not copied.
    preserve: (bytes, options, onProgress) =>
      call({ op: "preserve", bytes, options }, [bytes], onProgress),
    assemble: (pages, onProgress) =>
      call(
        { op: "assemble", pages },
        pages.map((page) => page.jpeg),
        onProgress,
      ),
    abort() {
      aborted = true;
      worker.terminate(); // stops the work immediately
      if (!pending) return;
      const current = pending;
      pending = null;
      current.reject(new CancelledError());
    },
    dispose() {
      aborted = true;
      worker.terminate();
    },
  };
}

// Used only when the browser cannot run workers.
function createMainThreadBackend(): Backend {
  return {
    async mergeStart() {
      const { startMerge } = await import("@/lib/pdf/merger");
      await startMerge();
    },
    async mergeAdd(bytes) {
      const { addToMerge } = await import("@/lib/pdf/merger");
      return addToMerge(new Uint8Array(bytes));
    },
    async mergeFinish() {
      const { finishMerge } = await import("@/lib/pdf/merger");
      const result = await finishMerge();
      return { bytes: result.bytes.buffer as ArrayBuffer, pageCount: result.pageCount };
    },
    async preserve(bytes, options, onProgress) {
      const { optimizePdf } = await import("@/lib/pdf/compressor");
      const result = await optimizePdf(new Uint8Array(bytes), options, onProgress);
      return {
        bytes: result.bytes.buffer as ArrayBuffer,
        pageCount: result.pageCount,
        stats: result.stats,
      };
    },
    async assemble(pages, onProgress) {
      const { assemblePdf } = await import("@/lib/pdf/compressor");
      const bytes = await assemblePdf(
        pages.map((page) => ({ ...page, jpeg: new Uint8Array(page.jpeg) })),
        onProgress,
      );
      return { bytes: bytes.buffer as ArrayBuffer, pageCount: pages.length, stats: null };
    },
    abort() {},
    dispose() {},
  };
}

export function createBackend(): Backend {
  if (typeof Worker !== "undefined") {
    try {
      return createWorkerBackend();
    } catch {
      // for example a blocked worker: use the main thread instead
    }
  }
  return createMainThreadBackend();
}

// ---------- helpers ----------

function buildOutputName(originalName: string): string {
  const dot = originalName.lastIndexOf(".");
  const stem = dot > 0 ? originalName.slice(0, dot) : originalName;
  return `${stem}-compressed.pdf`;
}

function describePreserve(
  stats: PreserveStats,
  outputSize: number,
  originalSize: number,
  removedMetadata: boolean,
): string {
  const notes: string[] = [];
  if (stats.imagesFound > 0) {
    notes.push(
      `Recompressed ${stats.imagesRecompressed} of ${stats.imagesFound} JPEG pictures.`,
    );
  }
  if (stats.imagesSkipped > 0) {
    notes.push(
      `${stats.imagesSkipped} other picture${stats.imagesSkipped === 1 ? " uses" : "s use"} a format that Preserve content leaves unchanged.`,
    );
  }
  if (stats.unusedObjectsRemoved > 0) {
    notes.push(`Removed ${stats.unusedObjectsRemoved} unused objects.`);
  }
  if (removedMetadata) notes.push("Document metadata was removed.");
  if (stats.imagesFound === 0 && outputSize >= originalSize) {
    notes.push(
      "There were no JPEG pictures to recompress, so little can be saved here. Visual compression can make it smaller, but it turns pages into pictures.",
    );
  }
  return notes.join(" ");
}

// ---------- the batch itself ----------

let cancelRequested = false;
let activeBackend: Backend | null = null;

export async function startPdfJob(
  allItems: readonly FileItem[],
  settings: PdfSettings,
): Promise<void> {
  // Prevent duplicate requests while a batch is already running.
  if (jobState.running) return;
  // Files that could not be read (password, damaged) are not processed.
  const items = allItems.filter(
    (item) => item.error === null && item.pageCount !== null,
  );
  if (items.length === 0) return;

  cancelRequested = false;
  let finished = 0;
  const level = PDF_LEVELS[settings.level];
  const update = (label: string | null, fraction: number) =>
    setJobState({ running: true, total: items.length, finished, label, fraction });

  update(null, 0);
  for (const item of items) {
    fileStore.resetOutput("pdf-compress", item.id);
    fileStore.updateItem("pdf-compress", item.id, { status: "queued", error: null });
  }

  const backend = createBackend();
  activeBackend = backend;

  try {
    for (const item of items) {
      if (cancelRequested) {
        fileStore.updateItem("pdf-compress", item.id, { status: "cancelled" });
        finished++;
        update(null, 0);
        continue;
      }

      fileStore.updateItem("pdf-compress", item.id, { status: "processing" });
      update("Starting…", 0);

      try {
        let result: BackendResult;
        let note: string;

        if (settings.mode === "preserve") {
          const bytes = await item.file.arrayBuffer();
          result = await backend.preserve(
            bytes,
            {
              quality: level.quality,
              maxImageEdge: level.maxImageEdge,
              removeMetadata: settings.removeMetadata,
            },
            (done, total) =>
              update(
                total > 0
                  ? `Optimizing picture ${Math.min(done + 1, total)} of ${total}`
                  : "Optimizing…",
                total > 0 ? done / total : 0.5,
              ),
          );
          note = describePreserve(
            result.stats ?? {
              imagesFound: 0,
              imagesSkipped: 0,
              imagesRecompressed: 0,
              unusedObjectsRemoved: 0,
            },
            result.bytes.byteLength,
            item.originalSize,
            settings.removeMetadata,
          );
        } else {
          const pages = await renderPagesToJpeg(
            item.file,
            { dpi: Number(settings.visualDpi), quality: level.quality },
            (done, total) =>
              update(
                `Rendering page ${Math.min(done + 1, total)} of ${total}`,
                (done / total) * 0.9,
              ),
            () => cancelRequested,
          );
          result = await backend.assemble(pages, (done, total) =>
            update("Building the new PDF…", 0.9 + (done / total) * 0.1),
          );
          note =
            "Pages were converted to pictures. Selectable text, links and forms are no longer available.";
        }

        // Safety check: the new file must have every page of the original.
        if (result.pageCount !== item.pageCount) {
          throw new PdfJobError(
            "The result did not pass the page-count check, so it was discarded.",
          );
        }

        fileStore.setOutput("pdf-compress", item.id, {
          blob: new Blob([result.bytes], { type: "application/pdf" }),
          fileName: buildOutputName(item.name),
          mimeType: "application/pdf",
          formatLabel: "PDF",
          width: null,
          height: null,
          note: note || null,
          targetMet: null,
          pageCount: result.pageCount,
        });
        addHistoryRecord({
          id: makeId(),
          fileName: item.name,
          format: "PDF",
          originalSize: item.originalSize,
          outputSize: result.bytes.byteLength,
          processedAt: new Date().toISOString(),
          status: "completed",
        });
      } catch (error) {
        if (
          error instanceof CancelledError ||
          error instanceof RenderCancelledError ||
          cancelRequested
        ) {
          fileStore.updateItem("pdf-compress", item.id, { status: "cancelled" });
        } else {
          const message =
            error instanceof PdfJobError || error instanceof RenderLimitError
              ? error.message
              : "This PDF could not be compressed. It may use features that are not supported.";
          fileStore.updateItem("pdf-compress", item.id, {
            status: "failed",
            error: message,
          });
          addHistoryRecord({
            id: makeId(),
            fileName: item.name,
            format: "PDF",
            originalSize: item.originalSize,
            outputSize: null,
            processedAt: new Date().toISOString(),
            status: "failed",
          });
        }
      }
      finished++;
      update(null, 0);
    }
  } finally {
    backend.dispose(); // always clean up the worker
    activeBackend = null;
    setJobState(IDLE_PDF_JOB);
  }
}

export function cancelPdfJob(): void {
  cancelRequested = true;
  activeBackend?.abort();
}
