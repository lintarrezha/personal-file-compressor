// Creates a unique id. crypto.randomUUID needs a secure context (https or
// localhost), so we keep a simple fallback.
export function makeId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}
