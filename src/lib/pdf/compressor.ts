// The PDF engine. It runs in a Web Worker (src/workers/pdf.worker.ts) and uses
// only browser APIs and pdf-lib: the file never leaves the device.
//
// PRESERVE CONTENT mode (optimizePdf)
//   The pages are NOT redrawn, so text stays selectable and links, vectors and
//   page sizes stay exactly as they were. Only these things change:
//   1. JPEG pictures inside the PDF are recompressed (and scaled down if they
//      are huge). This is where scanned documents get their big savings.
//   2. Objects nothing refers to are removed.
//   3. Optionally the document metadata is removed.
//   4. The file is saved with compact object streams.
//   A PDF that is only text and vector shapes has little to gain.
//
// VISUAL mode (assemblePdf)
//   The page pictures are made on the page (see renderer.ts); here they are put
//   together into a new PDF with the same page sizes.

import {
  EncryptedPDFError,
  PDFArray,
  PDFBool,
  PDFDict,
  PDFDocument,
  PDFName,
  PDFNumber,
  PDFRawStream,
  PDFRef,
  PDFStream,
  decodePDFRawStream,
  type PDFContext,
  type PDFObject,
} from "@cantoo/pdf-lib";
import { MIN_IMAGE_BYTES, MIN_IMAGE_SAVING } from "@/config/pdf";

export type PdfEngineErrorCode = "password" | "invalid";

// An error whose message is safe to show to the user.
export class PdfEngineError extends Error {
  constructor(
    public code: PdfEngineErrorCode,
    message: string,
  ) {
    super(message);
  }
}

export interface PreserveOptions {
  quality: number; // JPEG quality, 0-1
  maxImageEdge: number; // longest side of a picture, in pixels
  removeMetadata: boolean;
}

export interface PreserveStats {
  imagesFound: number; // JPEG pictures that could be recompressed
  imagesSkipped: number; // other pictures, left unchanged (other formats)
  imagesRecompressed: number; // pictures that really became smaller
  unusedObjectsRemoved: number;
}

export interface PreserveResult {
  bytes: Uint8Array;
  pageCount: number;
  stats: PreserveStats;
}

const name = (value: string) => PDFName.of(value);

// ---------- finding pictures that are safe to recompress ----------

// Filters that may wrap a JPEG (for example ASCII85 text encoding in old PDFs).
const WRAPPER_FILTERS = new Set([
  "/ASCII85Decode",
  "/ASCIIHexDecode",
  "/FlateDecode",
  "/LZWDecode",
  "/RunLengthDecode",
]);

// Returns the filter names of a picture, or null when it has none.
function getFilterNames(dict: PDFDict): string[] | null {
  const filter = dict.lookup(name("Filter"));
  if (filter instanceof PDFName) return [filter.asString()];
  if (filter instanceof PDFArray) {
    const names: string[] = [];
    for (let i = 0; i < filter.size(); i++) {
      const entry = filter.lookup(i);
      if (!(entry instanceof PDFName)) return null;
      names.push(entry.asString());
    }
    return names;
  }
  return null;
}

// True when the picture is a JPEG, possibly wrapped in simple filters.
function isJpeg(dict: PDFDict): boolean {
  const names = getFilterNames(dict);
  if (!names || names.length === 0) return false;
  if (names[names.length - 1] !== "/DCTDecode") return false;
  return names.slice(0, -1).every((filter) => WRAPPER_FILTERS.has(filter));
}

// Gets the plain JPEG bytes, undoing wrapper filters such as ASCII85.
function getJpegBytes(
  stream: PDFRawStream,
  context: PDFContext,
): Uint8Array | null {
  const names = getFilterNames(stream.dict);
  if (!names || names.length === 0) return null;
  if (names.length === 1) return stream.contents; // already a plain JPEG

  const wrapper = stream.dict.clone(context);
  wrapper.set(
    name("Filter"),
    context.obj(names.slice(0, -1).map((filter) => name(filter.slice(1)))),
  );
  wrapper.delete(name("DecodeParms"));
  try {
    return decodePDFRawStream(PDFRawStream.of(wrapper, stream.contents)).decode();
  } catch {
    return null;
  }
}

// "rgb" or "gray" for colour spaces we can safely redraw. CMYK, indexed and
// special colour spaces return null: those pictures are left untouched.
function getColorKind(dict: PDFDict): "rgb" | "gray" | null {
  const space = dict.lookup(name("ColorSpace"));
  if (space instanceof PDFName) {
    if (space.asString() === "/DeviceRGB") return "rgb";
    if (space.asString() === "/DeviceGray") return "gray";
    return null;
  }
  if (space instanceof PDFArray && space.size() >= 2) {
    const kind = space.lookup(0);
    const profile = space.lookup(1);
    if (
      kind instanceof PDFName &&
      kind.asString() === "/ICCBased" &&
      profile instanceof PDFStream
    ) {
      const components = profile.dict.lookup(name("N"));
      if (components instanceof PDFNumber) {
        if (components.asNumber() === 3) return "rgb";
        if (components.asNumber() === 1) return "gray";
      }
    }
  }
  return null;
}

function isSafeImage(dict: PDFDict): boolean {
  const bits = dict.lookup(name("BitsPerComponent"));
  if (!(bits instanceof PDFNumber) || bits.asNumber() !== 8) return false;
  if (dict.has(name("Mask")) || dict.has(name("Decode"))) return false;
  const imageMask = dict.lookup(name("ImageMask"));
  if (imageMask instanceof PDFBool && imageMask === PDFBool.True) return false;
  return isJpeg(dict) && getColorKind(dict) !== null;
}

// ---------- recompressing one JPEG ----------

interface RecompressedImage {
  bytes: Uint8Array;
  width: number;
  height: number;
}

async function recompressJpeg(
  original: Uint8Array,
  quality: number,
  maxEdge: number,
): Promise<RecompressedImage | null> {
  if (typeof OffscreenCanvas === "undefined") return null;
  let bitmap: ImageBitmap | null = null;
  try {
    // "none": a PDF ignores the EXIF rotation stored inside a JPEG.
    bitmap = await createImageBitmap(
      new Blob([original as BlobPart], { type: "image/jpeg" }),
      { imageOrientation: "none" },
    );
    const longest = Math.max(bitmap.width, bitmap.height);
    const scale = longest > maxEdge ? maxEdge / longest : 1;
    const width = Math.max(1, Math.round(bitmap.width * scale));
    const height = Math.max(1, Math.round(bitmap.height * scale));

    const canvas = new OffscreenCanvas(width, height);
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(bitmap, 0, 0, width, height);

    const blob = await canvas.convertToBlob({ type: "image/jpeg", quality });
    if (blob.type !== "image/jpeg") return null;
    return { bytes: new Uint8Array(await blob.arrayBuffer()), width, height };
  } catch {
    return null; // a picture we cannot decode is simply left as it is
  } finally {
    bitmap?.close();
  }
}

// ---------- removing objects nothing refers to ----------

function removeUnusedObjects(doc: PDFDocument): number {
  const context = doc.context;
  const reachable = new Set<string>();
  const pending: PDFObject[] = [];

  const { Root, Info } = context.trailerInfo;
  if (Root) pending.push(Root);
  if (Info) pending.push(Info);

  // Follow every reference starting from the document root.
  while (pending.length > 0) {
    const object = pending.pop();
    if (object instanceof PDFRef) {
      if (reachable.has(object.tag)) continue;
      reachable.add(object.tag);
      const target = context.lookup(object);
      if (target) pending.push(target);
    } else if (object instanceof PDFDict) {
      pending.push(...object.values());
    } else if (object instanceof PDFStream) {
      pending.push(...object.dict.values());
    } else if (object instanceof PDFArray) {
      for (let i = 0; i < object.size(); i++) pending.push(object.get(i));
    }
  }

  const unused = context
    .enumerateIndirectObjects()
    .map(([ref]) => ref)
    .filter((ref) => !reachable.has(ref.tag));
  unused.forEach((ref) => context.delete(ref));
  return unused.length;
}

function removeMetadata(doc: PDFDocument): void {
  const { Info } = doc.context.trailerInfo;
  if (Info instanceof PDFRef) doc.context.delete(Info);
  delete doc.context.trailerInfo.Info;

  const metadata = doc.catalog.get(name("Metadata"));
  if (metadata instanceof PDFRef) doc.context.delete(metadata);
  doc.catalog.delete(name("Metadata"));
}

// ---------- Preserve content mode ----------

export async function optimizePdf(
  source: Uint8Array,
  options: PreserveOptions,
  onProgress?: (done: number, total: number) => void,
): Promise<PreserveResult> {
  let doc: PDFDocument;
  try {
    doc = await PDFDocument.load(source, {
      updateMetadata: false, // do not stamp our name into the file
      throwOnInvalidObject: false,
    });
  } catch (error) {
    if (error instanceof EncryptedPDFError) {
      throw new PdfEngineError(
        "password",
        "This PDF is password-protected. Remove the password in your PDF app first, then add it again.",
      );
    }
    throw new PdfEngineError(
      "invalid",
      "Privy cannot safely optimize this PDF. Try Visual compression instead.",
    );
  }

  // 1. Find pictures. Pictures used as transparency masks are skipped.
  const images: { ref: PDFRef; stream: PDFRawStream }[] = [];
  const maskRefs = new Set<string>();
  for (const [ref, object] of doc.context.enumerateIndirectObjects()) {
    if (!(object instanceof PDFRawStream)) continue;
    if (object.dict.lookup(name("Subtype")) !== name("Image")) continue;
    const mask = object.dict.get(name("SMask"));
    if (mask instanceof PDFRef) maskRefs.add(mask.tag);
    images.push({ ref, stream: object });
  }
  const pictures = images.filter(({ ref }) => !maskRefs.has(ref.tag));
  const candidates = images.filter(
    ({ ref, stream }) =>
      !maskRefs.has(ref.tag) &&
      stream.contents.length >= MIN_IMAGE_BYTES &&
      isSafeImage(stream.dict),
  );

  // 2. Recompress them one by one.
  let recompressed = 0;
  for (let i = 0; i < candidates.length; i++) {
    const { ref, stream } = candidates[i];
    onProgress?.(i, candidates.length);
    const jpeg = getJpegBytes(stream, doc.context);
    const result = jpeg
      ? await recompressJpeg(jpeg, options.quality, options.maxImageEdge)
      : null;
    // Compare with what is stored now (which may include text encoding).
    const worthIt =
      result !== null &&
      result.bytes.length < stream.contents.length * (1 - MIN_IMAGE_SAVING);
    if (!worthIt) continue;

    const dict = stream.dict.clone(doc.context);
    dict.set(name("Width"), PDFNumber.of(result.width));
    dict.set(name("Height"), PDFNumber.of(result.height));
    // The redrawn picture is always RGB, even if the original was grey.
    dict.set(name("ColorSpace"), name("DeviceRGB"));
    dict.set(name("BitsPerComponent"), PDFNumber.of(8));
    dict.set(name("Filter"), name("DCTDecode"));
    dict.delete(name("DecodeParms"));
    doc.context.assign(ref, PDFRawStream.of(dict, result.bytes));
    recompressed++;
  }
  onProgress?.(candidates.length, candidates.length);

  // 3. Clean up and save.
  if (options.removeMetadata) removeMetadata(doc);
  const unusedObjectsRemoved = removeUnusedObjects(doc);
  const bytes = await doc.save({ useObjectStreams: true });

  return {
    bytes,
    pageCount: doc.getPageCount(),
    stats: {
      imagesFound: candidates.length,
      imagesSkipped: pictures.length - candidates.length,
      imagesRecompressed: recompressed,
      unusedObjectsRemoved,
    },
  };
}

// ---------- Visual compression: build a PDF from page pictures ----------

export interface PageImage {
  jpeg: Uint8Array;
  width: number; // page size in PDF points (1/72 inch)
  height: number;
}

export async function assemblePdf(
  pages: PageImage[],
  onProgress?: (done: number, total: number) => void,
): Promise<Uint8Array> {
  const doc = await PDFDocument.create({ updateMetadata: false });
  for (let i = 0; i < pages.length; i++) {
    const { jpeg, width, height } = pages[i];
    const image = await doc.embedJpg(jpeg);
    const page = doc.addPage([width, height]);
    page.drawImage(image, { x: 0, y: 0, width, height });
    onProgress?.(i + 1, pages.length);
  }
  return doc.save({ useObjectStreams: true });
}
