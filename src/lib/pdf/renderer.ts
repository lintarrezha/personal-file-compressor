// Visual compression, step 1: draw every PDF page and save it as a JPEG.
// PDF.js draws the pages (in a background worker when the browser allows it).
import { MAX_VISUAL_PAGES, MAX_VISUAL_PIXELS } from "@/config/pdf";
import { openPdf } from "@/lib/pdf/pdfjs";

export class RenderCancelledError extends Error {}
// An error with a message that is safe to show to the user.
export class RenderLimitError extends Error {}

export interface RenderedPage {
  jpeg: ArrayBuffer;
  width: number; // page size in PDF points (1/72 inch), as in the original
  height: number;
}

export interface RenderOptions {
  dpi: number;
  quality: number; // JPEG quality, 0-1
}

export async function renderPagesToJpeg(
  file: File,
  options: RenderOptions,
  onPage: (done: number, total: number) => void,
  isCancelled: () => boolean,
): Promise<RenderedPage[]> {
  const { pdf, close } = await openPdf(file, true);
  try {
    const total = pdf.numPages;
    if (total > MAX_VISUAL_PAGES) {
      throw new RenderLimitError(
        `Visual compression supports up to ${MAX_VISUAL_PAGES} pages per file. This PDF has ${total}.`,
      );
    }

    const pages: RenderedPage[] = [];
    for (let number = 1; number <= total; number++) {
      if (isCancelled()) throw new RenderCancelledError();
      onPage(number - 1, total);

      const page = await pdf.getPage(number);
      const base = page.getViewport({ scale: 1 }); // size in points
      let scale = options.dpi / 72;
      // Very large pages are drawn smaller so memory stays under control.
      const pixels = base.width * scale * (base.height * scale);
      if (pixels > MAX_VISUAL_PIXELS) scale *= Math.sqrt(MAX_VISUAL_PIXELS / pixels);
      const viewport = page.getViewport({ scale });

      const canvas = document.createElement("canvas");
      canvas.width = Math.ceil(viewport.width);
      canvas.height = Math.ceil(viewport.height);
      // A white background: JPEG has no transparency (it would turn black).
      await page.render({
        canvas,
        viewport,
        background: "rgb(255,255,255)",
      }).promise;

      const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob(resolve, "image/jpeg", options.quality),
      );
      canvas.width = 0; // release the pixels right away
      page.cleanup();
      if (!blob) throw new Error("A page picture could not be saved.");

      pages.push({
        jpeg: await blob.arrayBuffer(),
        width: base.width,
        height: base.height,
      });
    }
    onPage(total, total);
    return pages;
  } finally {
    await close(); // always free the document
  }
}
