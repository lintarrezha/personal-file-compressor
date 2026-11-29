import { HISTORY_KEY } from "@/config/storage";
import { createLocalStore } from "@/lib/storage/local-store";
import type { HistoryRecord, HistoryStatus } from "@/types/history";

const MAX_RECORDS = 200;
const EMPTY_HISTORY: HistoryRecord[] = [];
const STATUSES: readonly HistoryStatus[] = ["completed", "failed", "cancelled"];

function isRecord(value: unknown): value is HistoryRecord {
  if (typeof value !== "object" || value === null) return false;
  const r = value as Record<string, unknown>;
  return (
    typeof r.id === "string" &&
    typeof r.fileName === "string" &&
    typeof r.format === "string" &&
    typeof r.originalSize === "number" &&
    (r.outputSize === null || typeof r.outputSize === "number") &&
    typeof r.processedAt === "string" &&
    STATUSES.includes(r.status as HistoryStatus)
  );
}

function parseHistory(raw: unknown): HistoryRecord[] {
  return Array.isArray(raw) ? raw.filter(isRecord) : EMPTY_HISTORY;
}

export const historyStore = createLocalStore<HistoryRecord[]>(
  HISTORY_KEY,
  parseHistory,
  EMPTY_HISTORY,
);

// Phase 1 never calls this: nothing is processed yet, so there is nothing to
// record. Phase 2 will call it after a real compression finishes.
export function addHistoryRecord(record: HistoryRecord): void {
  const next = [record, ...historyStore.getSnapshot()].slice(0, MAX_RECORDS);
  historyStore.set(next);
}

export function removeHistoryRecord(id: string): void {
  historyStore.set(historyStore.getSnapshot().filter((r) => r.id !== id));
}

export function clearHistory(): void {
  historyStore.clear();
}
