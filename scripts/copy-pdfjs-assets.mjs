// Copies the optional PDF.js DATA files (fonts, character maps, colour profiles,
// image decoders) from node_modules into public/pdfjs, so Privy serves them
// itself (no external CDN, nothing leaves the device).
//
// PDF.js already works without them (its two worker files come from the
// bundler). With them, PDFs that do not embed their fonts, and some scanned or
// Asian-language PDFs, are drawn more faithfully.
//
// Runs automatically before "npm run dev" and "npm run build", and after
// "npm install". You can also run it by hand:  node scripts/copy-pdfjs-assets.mjs
import { cpSync, existsSync, mkdirSync, rmSync } from "node:fs";
import { join } from "node:path";

const source = join("node_modules", "pdfjs-dist");
const target = join("public", "pdfjs");

if (!existsSync(source)) {
  console.log("pdfjs-dist is not installed yet, skipping copy.");
  process.exit(0);
}

rmSync(target, { recursive: true, force: true });
mkdirSync(target, { recursive: true });

for (const folder of ["cmaps", "standard_fonts", "wasm", "iccs"]) {
  if (existsSync(join(source, folder))) {
    cpSync(join(source, folder), join(target, folder), { recursive: true });
  }
}
console.log("PDF.js data files copied to public/pdfjs");
