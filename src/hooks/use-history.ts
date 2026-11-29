"use client";

import { useSyncExternalStore } from "react";
import {
  clearHistory,
  historyStore,
  removeHistoryRecord,
} from "@/lib/storage/history";

export function useHistory() {
  const records = useSyncExternalStore(
    historyStore.subscribe,
    historyStore.getSnapshot,
    historyStore.getServerSnapshot,
  );
  return { records, remove: removeHistoryRecord, clear: clearHistory };
}
