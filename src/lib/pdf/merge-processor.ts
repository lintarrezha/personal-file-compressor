// Runs one PDF merge. Files are sent to the worker one at a time, in the order
// shown in the list, so memory use stays low. The result stays in memory only.

import { MAX_MERGE_TOTAL_BYTES, MIN_MERGE_FILES } from "@/config/merge";
import {
  CancelledError,
  createBackend,
  type Backend,
} from "@/lib/pdf/processor";
import { addHistoryRecord } from "@/lib/storage/history";
import { formatBytes } from "@/lib/file/formatter";
import { makeId } from "@/lib/utils/id";
import type { FileItem } from "@/types/file";

export interface MergeResult {
  blob: Blob;
  fileName: string;
  pageCount: number;
  fileCount: number;
}

export interface MergeJobState {
  running: boolean;
  total: number; // files to combine
  finished: number; // files added so far
  label: string | null;
  result: MergeResult | null;
  error: string | null;
}

export const IDLE_MERGE_JOB: MergeJobState = {
  running: false,
  total: 0,
  finished: 0,
  label: null,
  result: null,
  error: null,
};

let jobState: MergeJobState = IDLE_MERGE_JOB;
const listeners = new Set<() => void>();

function setJobState(next: MergeJobState): void {
  jobState = next;
  listeners.forEach((listener) => listener());
}

export const mergeJob = {
  subscribe(listener: () => void): () => void {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },
  getSnapshot: (): MergeJobState => jobState,
};

// Forget the last result (frees its memory). Called when the list changes.
export function clearMergeResult(): void {
  if (jobState.running) return;
  if (jobState.result !== null || jobState.error !== null) {
    setJobState(IDLE_MERGE_JOB);
  }
}

// ---------- the merge itself ----------

let cancelRequested = false;
let activeBackend: Backend | null = null;

export async function startMergeJob(
  allItems: readonly FileItem[],
  fileName: string,
): Promise<void> {
  // Prevent duplicate requests while a merge is already running.
  if (jobState.running) return;

  // Files that could not be read (password, damaged) are left out.
  const items = allItems.filter(
    (item) => item.error === null && item.pageCount !== null,
  );
  if (items.length < MIN_MERGE_FILES) return;

  const totalBytes = items.reduce((sum, item) => sum + item.originalSize, 0);
  if (totalBytes > MAX_MERGE_TOTAL_BYTES) {
    setJobState({
      ...IDLE_MERGE_JOB,
      error: `The files are ${formatBytes(totalBytes)} in total. The limit is ${formatBytes(MAX_MERGE_TOTAL_BYTES)}, because the merged file is built in memory.`,
    });
    return;
  }

  cancelRequested = false;
  const expectedPages = items.reduce((sum, item) => sum + (item.pageCount ?? 0), 0);
  let finished = 0;
  const update = (label: string | null) =>
    setJobState({
      running: true,
      total: items.length,
      finished,
      label,
      result: null,
      error: null,
    });

  update("Starting…");
  const backend = createBackend();
  activeBackend = backend;

  try {
    await backend.mergeStart();

    for (const item of items) {
      if (cancelRequested) throw new CancelledError();
      update(`Adding ${item.name}`);

      const bytes = await item.file.arrayBuffer();
      let added: number;
      try {
        added = await backend.mergeAdd(bytes);
      } catch (error) {
        if (error instanceof CancelledError) throw error;
        const reason = error instanceof Error ? error.message : "It could not be combined.";
        throw new Error(`${item.name}: ${reason}`);
      }
      // Each source must contribute exactly its own pages.
      if (added !== item.pageCount) {
        throw new Error(
          `${item.name}: the page count did not match, so the merge was stopped.`,
        );
      }
      finished++;
      update(null);
    }

    if (cancelRequested) throw new CancelledError();
    update("Saving the merged PDF…");
    const output = await backend.mergeFinish();

    // Safety check: no page may be missing or added.
    if (output.pageCount !== expectedPages) {
      throw new Error("The merged file did not pass the page-count check, so it was discarded.");
    }

    const blob = new Blob([output.bytes], { type: "application/pdf" });
    addHistoryRecord({
      id: makeId(),
      fileName,
      format: "PDF",
      originalSize: totalBytes,
      outputSize: blob.size,
      processedAt: new Date().toISOString(),
      status: "completed",
    });
    setJobState({
      ...IDLE_MERGE_JOB,
      result: { blob, fileName, pageCount: output.pageCount, fileCount: items.length },
    });
  } catch (error) {
    if (error instanceof CancelledError || cancelRequested) {
      setJobState(IDLE_MERGE_JOB);
    } else {
      setJobState({
        ...IDLE_MERGE_JOB,
        error:
          error instanceof Error
            ? error.message
            : "The PDFs could not be merged.",
      });
      addHistoryRecord({
        id: makeId(),
        fileName,
        format: "PDF",
        originalSize: totalBytes,
        outputSize: null,
        processedAt: new Date().toISOString(),
        status: "failed",
      });
    }
  } finally {
    backend.dispose(); // always clean up the worker
    activeBackend = null;
  }
}

export function cancelMergeJob(): void {
  cancelRequested = true;
  activeBackend?.abort();
}
