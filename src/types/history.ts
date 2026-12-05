export type HistoryStatus = "completed" | "failed" | "cancelled";

// Which tool made the record. Older records do not have it.
export type HistoryTool = "image" | "pdf-compress" | "pdf-merge";

// Only metadata. Never file contents or previews.
export interface HistoryRecord {
  id: string;
  fileName: string;
  format: string;
  originalSize: number;
  outputSize: number | null;
  processedAt: string; // ISO date string
  status: HistoryStatus;
  tool?: HistoryTool; // used for statistics (a merge is not a compression)
}
