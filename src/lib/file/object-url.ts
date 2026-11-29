// Keeps track of every Object URL we create so each one can be revoked.
// An Object URL keeps the file in memory until it is revoked.
export interface ObjectUrlRegistry {
  create(key: string, blob: Blob): string;
  revoke(key: string): void;
  revokeAll(): void;
  readonly activeCount: number;
}

export function createObjectUrlRegistry(): ObjectUrlRegistry {
  const urls = new Map<string, string>();

  function revoke(key: string): void {
    const url = urls.get(key);
    if (url === undefined) return;
    URL.revokeObjectURL(url);
    urls.delete(key);
  }

  return {
    create(key, blob) {
      revoke(key); // never leave an old URL behind for the same key
      const url = URL.createObjectURL(blob);
      urls.set(key, url);
      return url;
    },
    revoke,
    revokeAll() {
      for (const url of urls.values()) URL.revokeObjectURL(url);
      urls.clear();
    },
    get activeCount() {
      return urls.size;
    },
  };
}
