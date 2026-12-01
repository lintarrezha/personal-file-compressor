"use client";

import { useSyncExternalStore } from "react";
import {
  IDLE_JOB,
  cancelImageJob,
  imageJob,
  startImageJob,
} from "@/lib/image/processor";

export function useImageProcessing() {
  const job = useSyncExternalStore(
    imageJob.subscribe,
    imageJob.getSnapshot,
    () => IDLE_JOB,
  );
  return { job, start: startImageJob, cancel: cancelImageJob };
}
