// Loads PDF.js only when a PDF is actually used (it is a large library).
// All PDF.js support files are served from /pdfjs by Privy itself.
import type { PDFDocumentProxy } from "pdfjs-dist";
import { PDFJS_BASE } from "@/config/pdf";

type PdfjsModule = typeof import("pdfjs-dist");

let pdfjsPromise: Promise<PdfjsModule> | null = null;

function loadPdfjs(): Promise<PdfjsModule> {
  pdfjsPromise ??= import("pdfjs-dist").then((pdfjs) => {
    // The two worker files are handled by the bundler, so they always exist
    // (they come straight from node_modules). Only the optional data files
    // (fonts, character maps) are read from /pdfjs, see below.
    pdfjs.GlobalWorkerOptions.workerSrc = new URL(
      "pdfjs-dist/build/pdf.worker.min.mjs",
      import.meta.url,
    ).toString();
    // Lets PDF.js draw pages in a background worker (it falls back to the
    // main thread by itself when that is not possible).
    pdfjs.GlobalWorkerOptions.rendererSrc = new URL(
      "pdfjs-dist/build/pdf.renderer.min.mjs",
      import.meta.url,
    ).toString();
    return pdfjs;
  });
  return pdfjsPromise;
}

export type PdfOpenErrorCode = "password" | "invalid" | "engine" | "failed";

// An error with a safe, user-friendly message.
export class PdfOpenError extends Error {
  constructor(
    public code: PdfOpenErrorCode,
    message: string,
  ) {
    super(message);
  }
}

export const PDF_ERROR_MESSAGES: Record<PdfOpenErrorCode, string> = {
  password:
    "This PDF is password-protected. Remove the password in your PDF app first, then add it again.",
  invalid:
    "This PDF could not be read. The file may be damaged or not a real PDF.",
  engine:
    "Privy’s PDF engine could not start, so this file was not checked. Reload the page. If it keeps happening, run “npm run check:deps” and restart the app.",
  failed: "This PDF could not be opened.",
};

export interface OpenedPdf {
  pdf: PDFDocumentProxy;
  close: () => Promise<void>; // always call this to free memory
}

// Opens a PDF from a local file. `workerRendering` lets PDF.js draw pages in a
// background worker; small jobs (thumbnails) do not need it.
export async function openPdf(
  source: Blob,
  workerRendering: boolean,
): Promise<OpenedPdf> {
  let pdfjs: PdfjsModule;
  try {
    pdfjs = await loadPdfjs();
  } catch {
    pdfjsPromise = null; // allow a retry on the next file
    throw new PdfOpenError("engine", PDF_ERROR_MESSAGES.engine);
  }
  // PDF.js takes over (detaches) this buffer, so we read a fresh copy each time.
  const data = new Uint8Array(await source.arrayBuffer());

  const task = pdfjs.getDocument({
    data,
    cMapUrl: `${PDFJS_BASE}/cmaps/`,
    cMapPacked: true,
    standardFontDataUrl: `${PDFJS_BASE}/standard_fonts/`,
    wasmUrl: `${PDFJS_BASE}/wasm/`,
    iccUrl: `${PDFJS_BASE}/iccs/`,
    disableWorkerRendering: !workerRendering,
    verbosity: pdfjs.VerbosityLevel.ERRORS,
  });

  try {
    const pdf = await task.promise;
    return { pdf, close: () => task.destroy() };
  } catch (error) {
    await task.destroy().catch(() => undefined);
    const name = error instanceof Error ? error.name : "";
    if (name === "PasswordException") {
      throw new PdfOpenError("password", PDF_ERROR_MESSAGES.password);
    }
    if (name === "InvalidPDFException" || name === "MissingPDFException") {
      throw new PdfOpenError("invalid", PDF_ERROR_MESSAGES.invalid);
    }
    // The PDF engine itself (its worker) failed to load: not the file's fault.
    const text = error instanceof Error ? error.message : "";
    if (/worker|dynamically imported module|Failed to fetch/i.test(text)) {
      throw new PdfOpenError("engine", PDF_ERROR_MESSAGES.engine);
    }
    throw new PdfOpenError("failed", PDF_ERROR_MESSAGES.failed);
  }
}
