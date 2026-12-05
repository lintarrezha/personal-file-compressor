"use client";

import { useCallback, useEffect, useState } from "react";
import { onDownload } from "@/lib/file/download";

// Meminta browser menampilkan konfirmasi sebelum tab ditutup atau dimuat ulang
// jika:
// - proses masih berjalan, atau
// - ada hasil yang baru dibuat dan belum diunduh sama sekali.
//
// Teks konfirmasinya dibuat oleh browser dan tidak bisa diubah oleh aplikasi.
// Perpindahan halaman di dalam Privy tidak memicunya (file tetap ada di memori).
//
// Cara pakai:
//   const { markUnsaved } = useLeaveWarning(running, completed.length > 0);
//   await start(...);   // setelah proses selesai:
//   markUnsaved();
export function useLeaveWarning(running: boolean, hasResults: boolean) {
  const [unsaved, setUnsaved] = useState(false);

  // Setiap unduhan (satu file, semua file, atau ZIP) menandai hasil sudah disimpan.
  useEffect(() => onDownload(() => setUnsaved(false)), []);

  const active = running || (unsaved && hasResults);

  useEffect(() => {
    if (!active) return;
    const handleBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = ""; // diperlukan oleh beberapa browser
    };
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [active]);

  const markUnsaved = useCallback(() => setUnsaved(true), []);
  return { markUnsaved };
}
