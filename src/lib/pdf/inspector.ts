// Reads basic facts about a PDF locally: page count and a first-page thumbnail.
import { THUMBNAIL_WIDTH } from "@/config/pdf";
import { openPdf } from "@/lib/pdf/pdfjs";

export interface PdfDetails {
  pageCount: number;
  thumbnail: Blob | null;
}

export async function readPdfDetails(file: File): Promise<PdfDetails> {
  const { pdf, close } = await openPdf(file, false);
  try {
    const pageCount = pdf.numPages;
    let thumbnail: Blob | null = null;

    try {
      const page = await pdf.getPage(1);
      const base = page.getViewport({ scale: 1 });
      const viewport = page.getViewport({ scale: THUMBNAIL_WIDTH / base.width });
      const canvas = document.createElement("canvas");
      canvas.width = Math.ceil(viewport.width);
      canvas.height = Math.ceil(viewport.height);
      await page.render({
        canvas,
        viewport,
        background: "rgb(255,255,255)",
      }).promise;
      thumbnail = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob(resolve, "image/jpeg", 0.8),
      );
      canvas.width = 0; // release the pixels
      page.cleanup();
    } catch {
      // A page that cannot be drawn still has a valid page count.
    }

    return { pageCount, thumbnail };
  } finally {
    await close();
  }
}
