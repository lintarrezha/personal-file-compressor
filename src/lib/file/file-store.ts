// A small in-memory store for the files the user selected.
//
// Why a store instead of React state in each page?
// - Files survive when the user moves between pages (Overview -> Image page).
// - Object URLs are created and revoked in ONE place, so none are forgotten.
//
// Files live only in memory. Nothing is written to localStorage.
// This module must only be used from client components.

import {
  MAX_FILES_PER_WORKSPACE,
  WORKSPACE_KIND,
} from "@/config/files";
import { readImageDimensions } from "@/lib/file/metadata";
import { createObjectUrlRegistry } from "@/lib/file/object-url";
import { PDF_ERROR_MESSAGES, PdfOpenError } from "@/lib/pdf/pdfjs";
import { detectKind, validateFile } from "@/lib/file/validation";
import { makeId } from "@/lib/utils/id";
import type {
  AddFilesResult,
  FileItem,
  FileKind,
  FileOutput,
  RejectedFile,
  Workspace,
} from "@/types/file";
import { msg } from "@/i18n/message";

export const EMPTY_ITEMS: readonly FileItem[] = [];

let state: Record<Workspace, readonly FileItem[]> = {
  image: EMPTY_ITEMS,
  "pdf-compress": EMPTY_ITEMS,
  "pdf-merge": EMPTY_ITEMS,
  "id-photo": EMPTY_ITEMS,
};

const listeners = new Set<() => void>();
const urlRegistry = createObjectUrlRegistry();

function emit(): void {
  listeners.forEach((listener) => listener());
}

function setItems(workspace: Workspace, items: readonly FileItem[]): void {
  state = { ...state, [workspace]: items };
  emit();
}

// The preview of a compressed result uses its own Object URL key.
function outputKey(id: string): string {
  return `${id}:output`;
}

// Two files count as the same when name, size and modified time all match.
function duplicateKey(file: File): string {
  return `${file.name}|${file.size}|${file.lastModified}`;
}

function createItem(file: File, kind: FileKind): FileItem {
  const id = makeId();
  return {
    id,
    file,
    name: file.name,
    type: file.type,
    kind,
    status: "idle",
    // Only images get a preview in Phase 1. The URL is revoked on removal.
    originalPreview: kind === "image" ? urlRegistry.create(id, file) : null,
    outputPreview: null,
    output: null,
    originalSize: file.size,
    outputSize: null,
    width: null,
    height: null,
    pageCount: null,
    error: null,
  };
}

function patchItem(
  workspace: Workspace,
  id: string,
  patch: Partial<FileItem>,
): void {
  const current = state[workspace];
  // The user may have removed the file while we were reading it.
  if (!current.some((item) => item.id === id)) return;
  setItems(
    workspace,
    current.map((item) => (item.id === id ? { ...item, ...patch } : item)),
  );
}

async function loadImageDetails(
  workspace: Workspace,
  item: FileItem,
): Promise<void> {
  try {
    const size = await readImageDimensions(item.file, item.originalPreview);
    patchItem(workspace, item.id, size);
  } catch {
    patchItem(workspace, item.id, {
      status: "failed",
      error:
        msg("imageUnreadable"),
    });
  }
}

// PDFs are read one after another, so adding many files does not start many
// PDF.js workers at the same moment.
let pdfDetailsQueue: Promise<void> = Promise.resolve();

function isStillListed(workspace: Workspace, id: string): boolean {
  return state[workspace].some((item) => item.id === id);
}

async function loadPdfDetails(
  workspace: Workspace,
  item: FileItem,
): Promise<void> {
  if (!isStillListed(workspace, item.id)) return;
  try {
    // PDF.js is large, so it is loaded only when a PDF is really added.
    const { readPdfDetails } = await import("@/lib/pdf/inspector");
    const details = await readPdfDetails(item.file);
    if (!isStillListed(workspace, item.id)) return; // removed in the meantime
    const preview = details.thumbnail
      ? urlRegistry.create(item.id, details.thumbnail)
      : null;
    patchItem(workspace, item.id, {
      pageCount: details.pageCount,
      originalPreview: preview,
    });
  } catch (error) {
    patchItem(workspace, item.id, {
      status: "failed",
      error:
        error instanceof PdfOpenError
          ? error.message
          : PDF_ERROR_MESSAGES.failed,
    });
  }
}

export const fileStore = {
  subscribe(listener: () => void): () => void {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },

  getItems(workspace: Workspace): readonly FileItem[] {
    return state[workspace];
  },

  async addFiles(workspace: Workspace, files: File[]): Promise<AddFilesResult> {
    const kind = WORKSPACE_KIND[workspace];
    const rejected: RejectedFile[] = [];
    const accepted: File[] = [];

    // Step 1: validate every file (this reads only the first bytes).
    const results = await Promise.all(files.map((f) => validateFile(f, kind)));
    files.forEach((file, index) => {
      const result = results[index];
      if (result.ok) accepted.push(file);
      else
        rejected.push({
          name: file.name,
          code: result.code,
          message: result.message,
          params: result.params,
        });
    });

    // Step 2: add the valid ones. We read the list AFTER the awaits above,
    // so the duplicate check always uses the latest list.
    const current = state[workspace];
    const known = new Set(current.map((item) => duplicateKey(item.file)));
    const added: FileItem[] = [];

    for (const file of accepted) {
      const key = duplicateKey(file);
      if (known.has(key)) {
        rejected.push({
          name: file.name,
          code: "duplicate",
          message: "This file is already in the list.",
        });
        continue;
      }
      if (current.length + added.length >= MAX_FILES_PER_WORKSPACE) {
        rejected.push({
          name: file.name,
          code: "limit-reached",
          message: `You can add up to ${MAX_FILES_PER_WORKSPACE} files at a time.`,
          params: { limit: String(MAX_FILES_PER_WORKSPACE) },
        });
        continue;
      }
      known.add(key);
      added.push(createItem(file, kind));
    }

    if (added.length > 0) {
      setItems(workspace, [...current, ...added]);
      if (kind === "image") {
        added.forEach((item) => void loadImageDetails(workspace, item));
      } else {
        added.forEach((item) => {
          pdfDetailsQueue = pdfDetailsQueue.then(() =>
            loadPdfDetails(workspace, item),
          );
        });
      }
    }

    return { added, rejected };
  },

  removeFile(workspace: Workspace, id: string): void {
    urlRegistry.revoke(id);
    urlRegistry.revoke(outputKey(id));
    setItems(
      workspace,
      state[workspace].filter((item) => item.id !== id),
    );
  },

  clear(workspace: Workspace): void {
    state[workspace].forEach((item) => {
      urlRegistry.revoke(item.id);
      urlRegistry.revoke(outputKey(item.id));
    });
    setItems(workspace, EMPTY_ITEMS);
  },

  // Changes some fields of one file (for example its status).
  updateItem(
    workspace: Workspace,
    id: string,
    patch: Partial<FileItem>,
  ): void {
    patchItem(workspace, id, patch);
  },

  // Saves a real compression result and creates a temporary preview link.
  setOutput(workspace: Workspace, id: string, output: FileOutput): void {
    // The file may have been removed while it was being processed.
    if (!state[workspace].some((item) => item.id === id)) return;
    const previewUrl = urlRegistry.create(outputKey(id), output.blob);
    patchItem(workspace, id, {
      output,
      outputSize: output.blob.size,
      outputPreview: previewUrl,
      status: "completed",
      error: null,
    });
  },

  // Forgets an earlier result (and releases its memory) before processing again.
  resetOutput(workspace: Workspace, id: string): void {
    urlRegistry.revoke(outputKey(id));
    patchItem(workspace, id, {
      output: null,
      outputSize: null,
      outputPreview: null,
    });
  },

  // Moves a file one step up (-1) or down (+1). Used by the PDF Merger list.
  moveFile(workspace: Workspace, id: string, direction: -1 | 1): void {
    const list = [...state[workspace]];
    const from = list.findIndex((item) => item.id === id);
    const to = from + direction;
    if (from === -1 || to < 0 || to >= list.length) return;
    [list[from], list[to]] = [list[to], list[from]];
    setItems(workspace, list);
  },

  // Moves a file to a new position (used by drag and drop in the PDF Merger).
  reorder(workspace: Workspace, id: string, toIndex: number): void {
    const list = [...state[workspace]];
    const from = list.findIndex((item) => item.id === id);
    if (from === -1 || toIndex < 0 || toIndex >= list.length || from === toIndex) {
      return;
    }
    const [moved] = list.splice(from, 1);
    list.splice(toIndex, 0, moved);
    setItems(workspace, list);
  },

  // For tests and diagnostics: how many Object URLs are still alive.
  get activeObjectUrlCount(): number {
    return urlRegistry.activeCount;
  },
};

// Used by the Overview drop zone: sends images to the Image workspace and
// PDFs to the PDF Compressor workspace.
// Formats shown when the Overview drop zone rejects a file.
const ROUTE_FORMATS = ["JPG", "PNG", "WEBP", "AVIF", "PDF"];

export interface RouteFilesResult {
  imageCount: number;
  pdfCount: number;
  rejected: RejectedFile[];
}

export async function routeFiles(files: File[]): Promise<RouteFilesResult> {
  const images: File[] = [];
  const pdfs: File[] = [];
  const rejected: RejectedFile[] = [];

  for (const file of files) {
    const kind = detectKind(file);
    if (kind === "image") images.push(file);
    else if (kind === "pdf") pdfs.push(file);
    else
      rejected.push({
        name: file.name,
        code: "unsupported-type",
        message: "Unsupported file type. Use JPG, PNG, WEBP, AVIF or PDF.",
        params: { formats: ROUTE_FORMATS },
      });
  }

  const [imageResult, pdfResult] = await Promise.all([
    fileStore.addFiles("image", images),
    fileStore.addFiles("pdf-compress", pdfs),
  ]);

  return {
    imageCount: imageResult.added.length,
    pdfCount: pdfResult.added.length,
    rejected: [...rejected, ...imageResult.rejected, ...pdfResult.rejected],
  };
}
