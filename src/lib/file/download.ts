import { DOWNLOAD_GAP_MS } from "@/config/image";

// Screens can listen for downloads (for example to know that results were saved).
// Every download in the app goes through downloadBlob, so one place is enough.
const downloadListeners = new Set<() => void>();

export function onDownload(listener: () => void): () => void {
  downloadListeners.add(listener);
  return () => {
    downloadListeners.delete(listener);
  };
}

// Saves a Blob as a file using a temporary link. The link is revoked afterwards.
export function downloadBlob(blob: Blob, fileName: string): void {
  downloadListeners.forEach((listener) => listener());
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  link.rel = "noopener";
  document.body.appendChild(link);
  link.click();
  link.remove();
  // Give the browser time to start the download before releasing the memory.
  window.setTimeout(() => URL.revokeObjectURL(url), 30_000);
}

export interface DownloadableFile {
  blob: Blob;
  fileName: string;
}

// Downloads several files one after another (no ZIP in this phase).
export async function downloadMany(files: DownloadableFile[]): Promise<void> {
  for (const file of files) {
    downloadBlob(file.blob, file.fileName);
    await new Promise((resolve) => window.setTimeout(resolve, DOWNLOAD_GAP_MS));
  }
}
