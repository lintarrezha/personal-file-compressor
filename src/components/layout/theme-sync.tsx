"use client";

import { useTheme } from "@/hooks/use-theme";

// Renders nothing. It only keeps the <html> "dark" class in sync with the
// saved preference.
export function ThemeSync() {
  useTheme();
  return null;
}
