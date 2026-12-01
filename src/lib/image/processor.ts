// Runs a batch of images through the compression engine, one image at a time.
//
// - Uses a Web Worker when the browser supports it (the page stays responsive).
// - Falls back to the main thread otherwise.
// - The worker is created when a batch starts and terminated when it ends.
// - Results go into fileStore (memory) and a metadata-only record goes into
//   History. File contents are never stored.

import { fileStore } from "@/lib/file/file-store";
import {
  CompressionError,
  compressImage,
  type CompressOptions,
  type CompressResult,
} from "@/lib/image/compressor";
import {
  buildOutputName,
  formatLabel,
  getSourceFormat,
  resolveOutputFormat,
} from "@/lib/image/formats";
import type { WorkerRequest, WorkerResponse } from "@/lib/image/types";
import { addHistoryRecord } from "@/lib/storage/history";
import { makeId } from "@/lib/utils/id";
import type { FileItem } from "@/types/file";
import type { ImageSettings } from "@/types/image";

// ---------- batch state (read by the page through useSyncExternalStore) ----------

export interface ImageJobState {
  running: boolean;
  total: number;
  finished: number;
}

export const IDLE_JOB: ImageJobState = { running: false, total: 0, finished: 0 };

let jobState: ImageJobState = IDLE_JOB;
const listeners = new Set<() => void>();

function setJobState(next: ImageJobState): void {
  jobState = next;
  listeners.forEach((listener) => listener());
}

export const imageJob = {
  subscribe(listener: () => void): () => void {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },
  getSnapshot: (): ImageJobState => jobState,
};

// ---------- runners: worker or main thread ----------

class CancelledError extends Error {}

interface Runner {
  run(file: File, options: CompressOptions): Promise<CompressResult>;
  abort(): void;
  dispose(): void;
}

function createWorkerRunner(): Runner {
  const worker = new Worker(
    new URL("../../workers/image.worker.ts", import.meta.url),
    { type: "module" },
  );
  let pending: {
    id: string;
    resolve: (result: CompressResult) => void;
    reject: (error: Error) => void;
  } | null = null;
  // After the worker is stopped, a new call must fail at once, not wait forever.
  let aborted = false;

  worker.onmessage = (event: MessageEvent<WorkerResponse>) => {
    if (!pending || event.data.id !== pending.id) return;
    const current = pending;
    pending = null;
    if (event.data.ok) current.resolve(event.data.result);
    else current.reject(new Error(event.data.message));
  };
  worker.onerror = () => {
    if (!pending) return;
    const current = pending;
    pending = null;
    current.reject(new Error("The compression worker stopped unexpectedly."));
  };

  return {
    run(file, options) {
      if (aborted) return Promise.reject(new CancelledError());
      return new Promise<CompressResult>((resolve, reject) => {
        const id = makeId();
        pending = { id, resolve, reject };
        const request: WorkerRequest = { id, file, options };
        worker.postMessage(request);
      });
    },
    abort() {
      aborted = true;
      worker.terminate(); // stops the work immediately
      if (!pending) return;
      const current = pending;
      pending = null;
      current.reject(new CancelledError());
    },
    dispose() {
      worker.terminate();
    },
  };
}

function createMainThreadRunner(): Runner {
  return {
    async run(file, options) {
      try {
        return await compressImage(file, options);
      } catch (error) {
        if (error instanceof CompressionError) throw error;
        throw new Error("Compression failed unexpectedly.");
      }
    },
    abort() {
      // Work on the main thread cannot be interrupted. The batch stops after
      // the current image because cancelRequested is checked in the loop.
    },
    dispose() {},
  };
}

function createRunner(): Runner {
  const workerSupported =
    typeof Worker !== "undefined" && typeof OffscreenCanvas !== "undefined";
  if (workerSupported) {
    try {
      return createWorkerRunner();
    } catch {
      // For example a blocked worker: use the main thread instead.
    }
  }
  return createMainThreadRunner();
}

// ---------- turning page settings into engine options ----------

function buildOptions(item: FileItem, settings: ImageSettings) {
  const source = getSourceFormat(item.name);
  const { format, note } = resolveOutputFormat(source, settings.outputFormat);

  const targetKb = Number(settings.targetKb);
  const targetBytes =
    settings.targetKb.trim() !== "" && Number.isFinite(targetKb) && targetKb > 0
      ? Math.round(targetKb * 1024)
      : null;

  const options: CompressOptions = {
    format,
    quality: settings.quality / 100,
    maxEdge: settings.resize === "original" ? null : Number(settings.resize),
    targetBytes,
    allowShrink: settings.shrinkForTarget,
    sourceMayHaveAlpha: source !== "jpeg",
  };
  // PNG is lossless, so a target size cannot be used. Say so, do not ignore it.
  const pngIgnoresTarget = format === "png" && targetBytes !== null;
  return { options, format, formatNote: note, pngIgnoresTarget };
}

// Builds the explanation shown under a finished file.
function buildNote(
  formatNote: string | null,
  pngIgnoresTarget: boolean,
  result: CompressResult,
  settings: ImageSettings,
): string | null {
  const notes: string[] = [];
  if (formatNote) notes.push(formatNote);
  if (pngIgnoresTarget) {
    notes.push(
      "The target size was not used because PNG is saved losslessly. Choose JPG or WEBP output to use a target.",
    );
  }
  if (result.shrunkForTarget) {
    notes.push("The dimensions were reduced to reach the target size.");
  }
  if (result.targetMet === false) {
    notes.push(
      settings.shrinkForTarget
        ? "Try a larger target size."
        : "Turn on “Reduce dimensions if needed” or choose a larger target size.",
    );
  }
  return notes.length > 0 ? notes.join(" ") : null;
}

// ---------- the batch itself ----------

let cancelRequested = false;
let activeRunner: Runner | null = null;

export async function startImageJob(
  items: readonly FileItem[],
  settings: ImageSettings,
): Promise<void> {
  // Prevent duplicate requests while a batch is already running.
  if (jobState.running || items.length === 0) return;

  cancelRequested = false;
  let finished = 0;
  setJobState({ running: true, total: items.length, finished });

  for (const item of items) {
    fileStore.resetOutput("image", item.id);
    fileStore.updateItem("image", item.id, { status: "queued", error: null });
  }

  const runner = createRunner();
  activeRunner = runner;

  try {
    for (const item of items) {
      if (cancelRequested) {
        fileStore.updateItem("image", item.id, { status: "cancelled" });
        setJobState({ running: true, total: items.length, finished: ++finished });
        continue;
      }

      fileStore.updateItem("image", item.id, { status: "processing" });
      const { options, format, formatNote, pngIgnoresTarget } = buildOptions(
        item,
        settings,
      );

      try {
        const result = await runner.run(item.file, options);
        fileStore.setOutput("image", item.id, {
          blob: result.blob,
          fileName: buildOutputName(item.name, format),
          mimeType: result.mimeType,
          formatLabel: formatLabel(format),
          width: result.width,
          height: result.height,
          note: buildNote(formatNote, pngIgnoresTarget, result, settings),
          targetMet: result.targetMet,
        });
        addHistoryRecord({
          id: makeId(),
          fileName: item.name,
          format: formatLabel(format),
          originalSize: item.originalSize,
          outputSize: result.blob.size,
          processedAt: new Date().toISOString(),
          status: "completed",
        });
      } catch (error) {
        if (error instanceof CancelledError || cancelRequested) {
          fileStore.updateItem("image", item.id, { status: "cancelled" });
        } else {
          fileStore.updateItem("image", item.id, {
            status: "failed",
            error:
              error instanceof Error ? error.message : "Compression failed.",
          });
          addHistoryRecord({
            id: makeId(),
            fileName: item.name,
            format: formatLabel(format),
            originalSize: item.originalSize,
            outputSize: null,
            processedAt: new Date().toISOString(),
            status: "failed",
          });
        }
      }
      setJobState({ running: true, total: items.length, finished: ++finished });
    }
  } finally {
    runner.dispose(); // always clean up the worker
    activeRunner = null;
    setJobState(IDLE_JOB);
  }
}

export function cancelImageJob(): void {
  cancelRequested = true;
  activeRunner?.abort();
}
