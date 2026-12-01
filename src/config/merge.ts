// Safety limit for the PDF Merger. The merged file is built in memory, so the
// total size of all source files is limited (the result needs roughly the same
// amount of memory again).
export const MAX_MERGE_TOTAL_BYTES = 300 * 1024 * 1024; // 300 MB
export const MIN_MERGE_FILES = 2;
export const DEFAULT_MERGE_NAME = "merged";
