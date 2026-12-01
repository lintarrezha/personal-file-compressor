"use client";

import { useSyncExternalStore } from "react";
import {
  IDLE_PDF_JOB,
  cancelPdfJob,
  pdfJob,
  startPdfJob,
} from "@/lib/pdf/processor";

export function usePdfProcessing() {
  const job = useSyncExternalStore(
    pdfJob.subscribe,
    pdfJob.getSnapshot,
    () => IDLE_PDF_JOB,
  );
  return { job, start: startPdfJob, cancel: cancelPdfJob };
}
