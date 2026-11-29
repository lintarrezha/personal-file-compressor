"use client";

import { useCallback, useSyncExternalStore } from "react";
import { preferencesStore } from "@/lib/storage/preferences";
import type { Preferences } from "@/types/settings";

export function usePreferences() {
  const preferences = useSyncExternalStore(
    preferencesStore.subscribe,
    preferencesStore.getSnapshot,
    preferencesStore.getServerSnapshot,
  );

  // Pass only the parts you want to change, for example { theme: "dark" }.
  const update = useCallback((patch: Partial<Preferences>) => {
    preferencesStore.set({ ...preferencesStore.getSnapshot(), ...patch });
  }, []);

  const reset = useCallback(() => {
    preferencesStore.clear(); // removes the saved data, so defaults apply again
  }, []);

  return { preferences, update, reset };
}
