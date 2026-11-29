export type HistoryStatus = "completed" | "failed" | "cancelled";

// Only metadata. Never file contents or previews.
export interface HistoryRecord {
  id: string;
  fileName: string;
  format: string;
  originalSize: number;
  outputSize: number | null;
  processedAt: string; // ISO date string
  status: HistoryStatus;
}
