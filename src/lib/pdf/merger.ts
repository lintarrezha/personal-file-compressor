// The PDF Merger engine. It runs in the PDF Web Worker and works in steps, so
// only ONE source file is in memory at a time (plus the merged result):
//   startMerge()  ->  addToMerge(file 1)  ->  addToMerge(file 2) ...  ->  finishMerge()
//
// Pages are COPIED, not redrawn. That keeps text selectable, pictures and
// vector shapes unchanged, and keeps each page's size and rotation.
// What is not carried over: bookmarks (outline), form fields, and links that
// point to another page of the same source file.

import { EncryptedPDFError, PDFDocument } from "@cantoo/pdf-lib";
import { PdfEngineError } from "@/lib/pdf/compressor";

let target: PDFDocument | null = null;

export async function startMerge(): Promise<void> {
  target = await PDFDocument.create({ updateMetadata: false });
}

// Adds every page of one PDF at the end. Returns how many pages were added.
export async function addToMerge(bytes: Uint8Array): Promise<number> {
  if (!target) {
    throw new PdfEngineError("invalid", "The merge was not started.");
  }

  let source: PDFDocument;
  try {
    source = await PDFDocument.load(bytes, {
      updateMetadata: false,
      throwOnInvalidObject: false,
    });
  } catch (error) {
    if (error instanceof EncryptedPDFError) {
      throw new PdfEngineError(
        "password",
        "This PDF is password-protected. Remove the password in your PDF app first.",
      );
    }
    throw new PdfEngineError(
      "invalid",
      "This PDF could not be combined safely. It may use features that are not supported.",
    );
  }

  const pages = await target.copyPages(source, source.getPageIndices());
  pages.forEach((page) => target?.addPage(page));
  return pages.length;
}

export async function finishMerge(): Promise<{ bytes: Uint8Array; pageCount: number }> {
  const document = target;
  target = null; // release the merged document after saving
  if (!document) {
    throw new PdfEngineError("invalid", "The merge was not started.");
  }
  const bytes = await document.save({ useObjectStreams: true });
  return { bytes, pageCount: document.getPageCount() };
}

export function abortMerge(): void {
  target = null;
}
