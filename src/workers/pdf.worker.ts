// Runs PDF optimization away from the page, so the interface stays responsive.
// It only talks to the page that created it: no network access.
import {
  PdfEngineError,
  assemblePdf,
  optimizePdf,
} from "@/lib/pdf/compressor";
import { addToMerge, finishMerge, startMerge } from "@/lib/pdf/merger";
import type { PdfWorkerRequest, PdfWorkerResponse } from "@/lib/pdf/types";
import { msg } from "@/i18n/message";

const scope = self as unknown as {
  onmessage: ((event: MessageEvent<PdfWorkerRequest>) => void) | null;
  postMessage(message: PdfWorkerResponse, transfer?: Transferable[]): void;
};

scope.onmessage = async (event) => {
  const request = event.data;
  const progress = (done: number, total: number) =>
    scope.postMessage({ id: request.id, type: "progress", done, total });

  try {
    if (request.op === "merge-start") {
      await startMerge();
      scope.postMessage({
        id: request.id,
        type: "done",
        bytes: new ArrayBuffer(0),
        pageCount: 0,
        stats: null,
      });
    } else if (request.op === "merge-add") {
      const added = await addToMerge(new Uint8Array(request.bytes));
      scope.postMessage({
        id: request.id,
        type: "done",
        bytes: new ArrayBuffer(0),
        pageCount: added,
        stats: null,
      });
    } else if (request.op === "merge-finish") {
      const result = await finishMerge();
      const buffer = result.bytes.buffer as ArrayBuffer;
      scope.postMessage(
        {
          id: request.id,
          type: "done",
          bytes: buffer,
          pageCount: result.pageCount,
          stats: null,
        },
        [buffer],
      );
    } else if (request.op === "preserve") {
      const result = await optimizePdf(
        new Uint8Array(request.bytes),
        request.options,
        progress,
      );
      const buffer = result.bytes.buffer as ArrayBuffer;
      scope.postMessage(
        {
          id: request.id,
          type: "done",
          bytes: buffer,
          pageCount: result.pageCount,
          stats: result.stats,
        },
        [buffer],
      );
    } else {
      const bytes = await assemblePdf(
        request.pages.map((page) => ({ ...page, jpeg: new Uint8Array(page.jpeg) })),
        progress,
      );
      const buffer = bytes.buffer as ArrayBuffer;
      scope.postMessage(
        {
          id: request.id,
          type: "done",
          bytes: buffer,
          pageCount: request.pages.length,
          stats: null,
        },
        [buffer],
      );
    }
  } catch (error) {
    // Only our own, user-friendly messages are passed on.
    if (error instanceof PdfEngineError) {
      scope.postMessage({
        id: request.id,
        type: "error",
        code: error.code,
        message: error.message,
      });
    } else {
      scope.postMessage({
        id: request.id,
        type: "error",
        code: "failed",
        message: msg("compressionFailed"),
      });
    }
  }
};
