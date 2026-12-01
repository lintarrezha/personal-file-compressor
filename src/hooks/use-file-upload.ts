"use client";

import { useCallback, useState, useSyncExternalStore } from "react";
import { EMPTY_ITEMS, fileStore } from "@/lib/file/file-store";
import type { AddFilesResult, RejectedFile, Workspace } from "@/types/file";

// Gives a page access to its list of selected files.
export function useWorkspaceFiles(workspace: Workspace) {
  const items = useSyncExternalStore(
    fileStore.subscribe,
    () => fileStore.getItems(workspace),
    () => EMPTY_ITEMS,
  );
  // Files from the latest selection that were not accepted, with the reason.
  const [rejected, setRejected] = useState<RejectedFile[]>([]);

  const addFiles = useCallback(
    async (files: File[]): Promise<AddFilesResult> => {
      const result = await fileStore.addFiles(workspace, files);
      setRejected(result.rejected);
      return result;
    },
    [workspace],
  );

  const removeFile = useCallback(
    (id: string) => fileStore.removeFile(workspace, id),
    [workspace],
  );

  const clear = useCallback(() => {
    fileStore.clear(workspace);
    setRejected([]);
  }, [workspace]);

  const moveFile = useCallback(
    (id: string, direction: -1 | 1) =>
      fileStore.moveFile(workspace, id, direction),
    [workspace],
  );

  const reorder = useCallback(
    (id: string, toIndex: number) => fileStore.reorder(workspace, id, toIndex),
    [workspace],
  );

  const dismissRejected = useCallback(() => setRejected([]), []);

  return {
    items,
    rejected,
    addFiles,
    removeFile,
    clear,
    moveFile,
    reorder,
    dismissRejected,
  };
}
