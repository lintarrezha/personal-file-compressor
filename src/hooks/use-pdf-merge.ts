"use client";

import { useSyncExternalStore } from "react";
import {
  IDLE_MERGE_JOB,
  cancelMergeJob,
  clearMergeResult,
  mergeJob,
  startMergeJob,
} from "@/lib/pdf/merge-processor";

export function usePdfMerge() {
  const job = useSyncExternalStore(
    mergeJob.subscribe,
    mergeJob.getSnapshot,
    () => IDLE_MERGE_JOB,
  );
  return { job, start: startMergeJob, cancel: cancelMergeJob, clearResult: clearMergeResult };
}
