// Runs the compression engine away from the page, so the interface stays
// responsive. It only talks to the page that created it: no network access.
import { CompressionError, compressImage } from "@/lib/image/compressor";
import type { WorkerRequest, WorkerResponse } from "@/lib/image/types";
import { msg } from "@/i18n/message";

const scope = self as unknown as {
  onmessage: ((event: MessageEvent<WorkerRequest>) => void) | null;
  postMessage(message: WorkerResponse): void;
};

scope.onmessage = async (event) => {
  const { id, file, options } = event.data;
  try {
    const result = await compressImage(file, options);
    scope.postMessage({ id, ok: true, result });
  } catch (error) {
    // Only our own, user-friendly messages are passed on.
    const message =
      error instanceof CompressionError
        ? error.message
        : msg("compressionFailed");
    scope.postMessage({ id, ok: false, message });
  }
};
