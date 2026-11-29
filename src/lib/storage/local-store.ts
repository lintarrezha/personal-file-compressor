// A tiny wrapper around localStorage that works with React's
// useSyncExternalStore. It keeps one parsed copy so React gets the same
// object back until the stored text really changes.
export interface LocalStore<T> {
  subscribe(listener: () => void): () => void;
  getSnapshot(): T;
  getServerSnapshot(): T;
  set(value: T): void;
  clear(): void;
}

export function createLocalStore<T>(
  key: string,
  parse: (raw: unknown) => T,
  fallback: T,
): LocalStore<T> {
  const listeners = new Set<() => void>();
  let cachedRaw: string | null | undefined; // undefined = not read yet
  let cachedValue: T = fallback;

  function notify(): void {
    listeners.forEach((listener) => listener());
  }

  function getSnapshot(): T {
    let raw: string | null;
    try {
      raw = window.localStorage.getItem(key);
    } catch {
      return fallback; // storage blocked (for example private mode)
    }
    if (raw === cachedRaw) return cachedValue;

    cachedRaw = raw;
    if (raw === null) {
      cachedValue = fallback;
    } else {
      try {
        cachedValue = parse(JSON.parse(raw));
      } catch {
        cachedValue = fallback; // damaged data: start fresh
      }
    }
    return cachedValue;
  }

  return {
    subscribe(listener) {
      listeners.add(listener);
      // Also react when another browser tab changes the same key.
      const onStorage = (event: StorageEvent) => {
        if (event.key === key || event.key === null) listener();
      };
      window.addEventListener("storage", onStorage);
      return () => {
        listeners.delete(listener);
        window.removeEventListener("storage", onStorage);
      };
    },
    getSnapshot,
    getServerSnapshot: () => fallback,
    set(value) {
      try {
        window.localStorage.setItem(key, JSON.stringify(value));
      } catch {
        // Storage is full or blocked. The setting simply will not persist.
      }
      notify();
    },
    clear() {
      try {
        window.localStorage.removeItem(key);
      } catch {
        // ignore
      }
      notify();
    },
  };
}
