// A small lossless PNG encoder.
//
// Browsers save canvases as PNG with a quick, general encoder. This one takes
// more time to find a smaller file, without changing any pixel colour:
//   1. If the picture uses 256 colours or fewer, store a colour palette
//      instead of full RGB values (typical for screenshots and graphics).
//   2. If nothing is transparent, drop the alpha channel.
//   3. For every row, try several PNG "filters" and keep the best one.
//   4. Compress with zlib at the maximum level (fflate).
//
// All metadata is left out. Nothing is sent anywhere.

import { zlibSync } from "fflate";
import { FAST_PNG_FILTER_PIXELS } from "@/config/image";

const SIGNATURE = new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10]);

// ---------- CRC32 (required by the PNG format) ----------

const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    table[n] = c >>> 0;
  }
  return table;
})();

function crc32(bytes: Uint8Array): number {
  let crc = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) {
    crc = CRC_TABLE[(crc ^ bytes[i]) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

// A PNG chunk = length, 4-letter type, data, CRC of (type + data).
function makeChunk(type: string, data: Uint8Array): Uint8Array {
  const chunk = new Uint8Array(12 + data.length);
  const view = new DataView(chunk.buffer);
  view.setUint32(0, data.length);
  for (let i = 0; i < 4; i++) chunk[4 + i] = type.charCodeAt(i);
  chunk.set(data, 8);
  view.setUint32(8 + data.length, crc32(chunk.subarray(4, 8 + data.length)));
  return chunk;
}

// ---------- choosing the most compact lossless layout ----------

interface Layout {
  colorType: 2 | 3 | 6; // 2 = RGB, 3 = palette, 6 = RGBA
  bitDepth: 1 | 2 | 4 | 8;
  channels: number; // values per pixel (palette images have 1)
  rows: Uint8Array; // all scanlines one after another, without filter bytes
  rowBytes: number;
  palette: Uint8Array | null; // RGB triplets
  transparency: Uint8Array | null; // alpha for the first palette entries
}

// Tries to describe the picture with at most 256 distinct colours.
function tryPalette(
  rgba: Uint8ClampedArray,
  width: number,
  height: number,
): Layout | null {
  const pixelCount = width * height;
  const colorIndex = new Map<number, number>(); // colour -> order of discovery
  const colors: number[] = [];
  const indices = new Uint8Array(pixelCount);

  for (let p = 0; p < pixelCount; p++) {
    const i = p * 4;
    const key =
      ((rgba[i] << 24) | (rgba[i + 1] << 16) | (rgba[i + 2] << 8) | rgba[i + 3]) >>> 0;
    let index = colorIndex.get(key);
    if (index === undefined) {
      if (colors.length === 256) return null; // too many colours for a palette
      index = colors.length;
      colorIndex.set(key, index);
      colors.push(key);
    }
    indices[p] = index;
  }

  // Put see-through colours first, so only a short tRNS chunk is needed.
  const order = colors.map((_, i) => i).sort((a, b) => (colors[a] & 255) - (colors[b] & 255));
  const newIndex = new Uint8Array(colors.length);
  const palette = new Uint8Array(colors.length * 3);
  let seeThrough = 0;
  order.forEach((oldIdx, position) => {
    newIndex[oldIdx] = position;
    const key = colors[oldIdx];
    palette[position * 3] = key >>> 24;
    palette[position * 3 + 1] = (key >>> 16) & 255;
    palette[position * 3 + 2] = (key >>> 8) & 255;
    if ((key & 255) < 255) seeThrough = position + 1;
  });
  const transparency = new Uint8Array(seeThrough);
  for (let position = 0; position < seeThrough; position++) {
    transparency[position] = colors[order[position]] & 255;
  }

  const bitDepth: 1 | 2 | 4 | 8 =
    colors.length <= 2 ? 1 : colors.length <= 4 ? 2 : colors.length <= 16 ? 4 : 8;
  const rowBytes = Math.ceil((width * bitDepth) / 8);
  const rows = new Uint8Array(rowBytes * height);
  const pixelsPerByte = 8 / bitDepth;

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const value = newIndex[indices[y * width + x]];
      const byteIndex = y * rowBytes + Math.floor(x / pixelsPerByte);
      const shift = 8 - bitDepth * ((x % pixelsPerByte) + 1);
      rows[byteIndex] |= value << shift;
    }
  }

  return {
    colorType: 3,
    bitDepth,
    channels: 1,
    rows,
    rowBytes,
    palette,
    transparency: seeThrough > 0 ? transparency : null,
  };
}

function chooseLayout(
  rgba: Uint8ClampedArray,
  width: number,
  height: number,
): Layout {
  const paletteLayout = tryPalette(rgba, width, height);
  if (paletteLayout) return paletteLayout;

  let opaque = true;
  for (let i = 3; i < rgba.length; i += 4) {
    if (rgba[i] < 255) {
      opaque = false;
      break;
    }
  }

  if (!opaque) {
    return {
      colorType: 6,
      bitDepth: 8,
      channels: 4,
      rows: new Uint8Array(rgba.buffer, rgba.byteOffset, rgba.byteLength),
      rowBytes: width * 4,
      palette: null,
      transparency: null,
    };
  }

  const rgb = new Uint8Array(width * height * 3);
  for (let p = 0, q = 0; p < rgba.length; p += 4, q += 3) {
    rgb[q] = rgba[p];
    rgb[q + 1] = rgba[p + 1];
    rgb[q + 2] = rgba[p + 2];
  }
  return {
    colorType: 2,
    bitDepth: 8,
    channels: 3,
    rows: rgb,
    rowBytes: width * 3,
    palette: null,
    transparency: null,
  };
}

// ---------- row filters ----------

function paeth(a: number, b: number, c: number): number {
  const p = a + b - c;
  const pa = Math.abs(p - a);
  const pb = Math.abs(p - b);
  const pc = Math.abs(p - c);
  if (pa <= pb && pa <= pc) return a;
  return pb <= pc ? b : c;
}

// Applies one filter type to a row. `prev` is the row above (zeros for row 0).
function applyFilter(
  type: number,
  cur: Uint8Array,
  prev: Uint8Array,
  out: Uint8Array,
  bytesPerPixel: number,
): void {
  for (let x = 0; x < cur.length; x++) {
    const a = x >= bytesPerPixel ? cur[x - bytesPerPixel] : 0; // left
    const b = prev[x]; // above
    const c = x >= bytesPerPixel ? prev[x - bytesPerPixel] : 0; // above-left
    let predicted = 0;
    if (type === 1) predicted = a;
    else if (type === 2) predicted = b;
    else if (type === 3) predicted = (a + b) >> 1;
    else if (type === 4) predicted = paeth(a, b, c);
    out[x] = (cur[x] - predicted) & 255;
  }
}

// For every row keep the filter whose output looks "smallest" (the usual
// heuristic: the lowest sum of absolute byte values).
function filterRows(layout: Layout, height: number, fast: boolean): Uint8Array {
  const { rows, rowBytes } = layout;
  const bytesPerPixel = Math.max(1, Math.ceil((layout.channels * layout.bitDepth) / 8));
  const candidates = fast ? [0, 1, 2] : [0, 1, 2, 3, 4];
  const scratch = new Uint8Array(rowBytes);
  const best = new Uint8Array(rowBytes);
  const zeroRow = new Uint8Array(rowBytes);
  const output = new Uint8Array((rowBytes + 1) * height);

  for (let y = 0; y < height; y++) {
    const cur = rows.subarray(y * rowBytes, (y + 1) * rowBytes);
    const prev = y > 0 ? rows.subarray((y - 1) * rowBytes, y * rowBytes) : zeroRow;
    let bestScore = Infinity;
    let bestType = 0;

    for (const type of candidates) {
      applyFilter(type, cur, prev, scratch, bytesPerPixel);
      let score = 0;
      for (let x = 0; x < rowBytes; x++) {
        const v = scratch[x];
        score += v < 128 ? v : 256 - v;
      }
      if (score < bestScore) {
        bestScore = score;
        bestType = type;
        best.set(scratch);
      }
    }

    const start = y * (rowBytes + 1);
    output[start] = bestType;
    output.set(best, start + 1);
  }
  return output;
}

// ---------- compression ----------

// The browser's built-in zlib (CompressionStream "deflate" writes the zlib
// format that PNG needs). It is better than fflate on noisy pictures such as
// photos. Returns null when the browser does not offer it.
async function browserDeflate(data: Uint8Array): Promise<Uint8Array | null> {
  if (typeof CompressionStream === "undefined") return null;
  try {
    const stream = new Blob([data as BlobPart])
      .stream()
      .pipeThrough(new CompressionStream("deflate"));
    return new Uint8Array(await new Response(stream).arrayBuffer());
  } catch {
    return null;
  }
}

// fflate (maximum level) is better on graphics and screenshots, the browser's
// zlib on photos. Both are lossless, so we keep the smaller result.
async function deflateSmallest(data: Uint8Array): Promise<Uint8Array> {
  const withFflate = zlibSync(data, { level: 9, mem: 12 });
  const withBrowser = await browserDeflate(data);
  return withBrowser && withBrowser.length < withFflate.length
    ? withBrowser
    : withFflate;
}

// ---------- the encoder ----------

export async function encodePng(
  rgba: Uint8ClampedArray,
  width: number,
  height: number,
): Promise<Uint8Array> {
  const layout = chooseLayout(rgba, width, height);
  const fast = width * height > FAST_PNG_FILTER_PIXELS;
  const compressed = await deflateSmallest(filterRows(layout, height, fast));

  const header = new Uint8Array(13);
  const view = new DataView(header.buffer);
  view.setUint32(0, width);
  view.setUint32(4, height);
  header[8] = layout.bitDepth;
  header[9] = layout.colorType;
  // header[10..12] stay 0: standard compression, filter method, no interlace

  const parts: Uint8Array[] = [SIGNATURE, makeChunk("IHDR", header)];
  if (layout.palette) parts.push(makeChunk("PLTE", layout.palette));
  if (layout.transparency) parts.push(makeChunk("tRNS", layout.transparency));
  parts.push(makeChunk("IDAT", compressed), makeChunk("IEND", new Uint8Array(0)));

  const total = parts.reduce((sum, part) => sum + part.length, 0);
  const png = new Uint8Array(total);
  let offset = 0;
  for (const part of parts) {
    png.set(part, offset);
    offset += part.length;
  }
  return png;
}
