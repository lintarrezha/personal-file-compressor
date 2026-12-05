"use client";

import Link from "next/link";
import { StatTile } from "@/components/history/history-stats";
import { Card } from "@/components/ui/card";
import { useHistory } from "@/hooks/use-history";
import { useLanguage } from "@/hooks/use-language";
import { formatBytes } from "@/lib/file/formatter";
import { computeHistoryStats } from "@/lib/stats";

// Ringkasan singkat penghematan di halaman Ringkasan. Angkanya sama dengan
// kartu statistik di Riwayat. Tidak tampil jika belum ada file yang selesai.
export function OverviewStats() {
  const { records } = useHistory();
  const { t } = useLanguage();
  const stats = computeHistoryStats(records);

  if (stats.completedCount === 0) return null;

  return (
    <Card className="space-y-4 p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-sm font-semibold">{t.overview.statsTitle}</h2>
        <Link
          href="/history"
          className="text-sm text-muted-foreground transition-colors hover:text-foreground"
        >
          {t.overview.statsLink}
        </Link>
      </div>
      <dl className="grid grid-cols-3 gap-4">
        <StatTile label={t.history.stats.saved} value={formatBytes(stats.savedBytes)} />
        <StatTile
          label={t.history.stats.reduction}
          value={stats.reductionPercent === null ? "–" : `${stats.reductionPercent}%`}
        />
        <StatTile label={t.history.stats.completed} value={String(stats.completedCount)} />
      </dl>
    </Card>
  );
}
