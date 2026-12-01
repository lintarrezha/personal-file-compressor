import type { CompressOptions, CompressResult } from "@/lib/image/compressor";

// Messages between the page and the worker.
export interface WorkerRequest {
  id: string;
  file: File; // a handle to the local file; its bytes are not copied
  options: CompressOptions;
}

export type WorkerResponse =
  | { id: string; ok: true; result: CompressResult }
  | { id: string; ok: false; message: string };
