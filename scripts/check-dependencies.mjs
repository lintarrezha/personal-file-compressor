// Checks that every external package imported in src/ and scripts/ is listed in
// package.json. Run it after placing new files:  npm run check:deps
// If something is missing, it prints the exact "npm install" command to run.
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { builtinModules } from "node:module";
import { join } from "node:path";

const packageJson = JSON.parse(readFileSync("package.json", "utf8"));
const listed = new Set([
  ...Object.keys(packageJson.dependencies ?? {}),
  ...Object.keys(packageJson.devDependencies ?? {}),
]);

// Collect all source files.
function collectFiles(folder) {
  let files = [];
  for (const entry of readdirSync(folder)) {
    const path = join(folder, entry);
    if (statSync(path).isDirectory()) files = files.concat(collectFiles(path));
    else if (/\.(ts|tsx|mjs|js)$/.test(entry)) files.push(path);
  }
  return files;
}

// "@scope/name/sub/path" -> "@scope/name",  "name/sub" -> "name"
function packageName(specifier) {
  const parts = specifier.split("/");
  return specifier.startsWith("@") ? parts.slice(0, 2).join("/") : parts[0];
}

const importPattern =
  /(?:from\s+|import\s*\(\s*|import\s+|require\(\s*)["']([^"']+)["']/g;
const missing = new Map(); // package -> files that import it

for (const folder of ["src", "scripts"]) {
  for (const file of collectFiles(folder)) {
    const text = readFileSync(file, "utf8");
    for (const match of text.matchAll(importPattern)) {
      const specifier = match[1];
      const isLocal =
        specifier.startsWith(".") || specifier.startsWith("@/") || specifier.startsWith("/");
      const isBuiltin =
        specifier.startsWith("node:") || builtinModules.includes(specifier.split("/")[0]);
      if (isLocal || isBuiltin) continue;
      const name = packageName(specifier);
      if (!listed.has(name)) {
        if (!missing.has(name)) missing.set(name, new Set());
        missing.get(name).add(file);
      }
    }
  }
}

// Optional PDF.js data files (fonts, character maps). Only a warning.
if (!existsSync(join("public", "pdfjs", "standard_fonts"))) {
  console.log(
    "NOTE: public/pdfjs is missing. PDFs still open, but some fonts are drawn less faithfully.\n" +
      "      Run:  node scripts/copy-pdfjs-assets.mjs   (it also runs on npm run dev / build)\n",
  );
}

if (missing.size === 0) {
  console.log("OK: every imported package is listed in package.json.");
} else {
  console.log("MISSING from package.json:");
  for (const [name, files] of missing) console.log(`  ${name}  (used in ${[...files][0]})`);
  console.log(`\nRun:  npm install ${[...missing.keys()].join(" ")}`);
  process.exit(1);
}
