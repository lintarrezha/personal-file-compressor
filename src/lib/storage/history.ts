import { HISTORY_KEY } from "@/config/storage";
import { createLocalStore } from "@/lib/storage/local-store";
import type { HistoryRecord, HistoryStatus, HistoryTool } from "@/types/history";

export const MAX_RECORDS = 200;
const EMPTY_HISTORY: HistoryRecord[] = [];
const STATUSES: readonly HistoryStatus[] = ["completed", "failed", "cancelled"];
const TOOLS: readonly HistoryTool[] = ["image", "pdf-compress", "pdf-merge"];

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

// "tool" is optional (older records do not have it). An unknown value is
// dropped instead of rejecting the whole record.
function withValidTool(record: HistoryRecord): HistoryRecord {
  if (record.tool === undefined || TOOLS.includes(record.tool)) return record;
  return { ...record, tool: undefined };
}

function parseHistory(raw: unknown): HistoryRecord[] {
  return Array.isArray(raw) ? raw.filter(isRecord).map(withValidTool) : EMPTY_HISTORY;
}

export const historyStore = createLocalStore<HistoryRecord[]>(
  HISTORY_KEY,
  parseHistory,
  EMPTY_HISTORY,
);

// Called by the image, PDF compression and PDF merge processors after a file
// finishes or fails.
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
