// Turns text typed by the user into a safe PDF file name.
// Removes characters that Windows, macOS or Linux do not allow in file names.
const ILLEGAL_CHARACTERS = /[\\/:*?"<>|\u0000-\u001f]/g;
const WINDOWS_RESERVED = /^(con|prn|aux|nul|com[1-9]|lpt[1-9])$/i;

export function toPdfFileName(input: string, fallbackStem = "merged"): string {
  let stem = input
    .replace(ILLEGAL_CHARACTERS, "")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/\.pdf$/i, "") // the extension is added back below
    .replace(/[. ]+$/, "") // Windows does not allow names ending in a dot or space
    .trim();

  if (stem === "") stem = fallbackStem;
  if (WINDOWS_RESERVED.test(stem)) stem = `${stem}-file`;
  return `${stem.slice(0, 100)}.pdf`;
}
