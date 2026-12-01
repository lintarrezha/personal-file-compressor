export type PdfMode = "preserve" | "visual";
export type PdfLevel = "low" | "medium" | "high";
export type PdfDpi = "72" | "100" | "150" | "200";

export interface PdfPreferences {
  mode: PdfMode;
  level: PdfLevel;
  visualDpi: PdfDpi;
}

// What the user chose on the PDF Compressor page.
export interface PdfSettings {
  mode: PdfMode;
  level: PdfLevel;
  visualDpi: PdfDpi;
  removeMetadata: boolean; // Preserve content mode only
}
