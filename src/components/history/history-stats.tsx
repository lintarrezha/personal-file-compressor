"use client";

import type { ReactNode } from "react";
import { Card } from "@/components/ui/card";
import { useLanguage } from "@/hooks/use-language";
import { formatBytes } from "@/lib/file/formatter";
import { computeHistoryStats } from "@/lib/stats";
import type { HistoryRecord } from "@/types/history";

export function StatTile({
  label,
  value,
  detail,
}: {
  label: string;
  value: string;
  detail?: string;
}) {
  return (
    <div className="min-w-0">
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="mt-1 truncate text-xl font-semibold tracking-tight">{value}</dd>
      {detail ? <dd className="mt-0.5 text-xs text-muted-foreground">{detail}</dd> : null}
    </div>
  );
}

function Note({ children }: { children: ReactNode }) {
  return <p className="text-xs text-muted-foreground">{children}</p>;
}

// Ringkasan angka dari catatan riwayat. Dihitung di browser, tidak ada data baru.
export function HistoryStats({ records }: { records: readonly HistoryRecord[] }) {
  const { t } = useLanguage();
  const s = t.history.stats;
  const stats = computeHistoryStats(records);

  return (
    <Card className="space-y-4 p-5">
      <h2 className="text-sm font-semibold">{s.title(stats.recordCount)}</h2>
      <dl className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatTile
          label={s.saved}
          value={formatBytes(stats.savedBytes)}
          detail={
            stats.compressedCount > 0
              ? s.beforeAfter(formatBytes(stats.originalBytes), formatBytes(stats.outputBytes))
              : undefined
          }
        />
        <StatTile
          label={s.reduction}
          value={stats.reductionPercent === null ? "–" : `${stats.reductionPercent}%`}
        />
        <StatTile
          label={s.completed}
          value={String(stats.completedCount)}
          detail={s.breakdown(
            stats.completedByTool.image,
            stats.completedByTool["pdf-compress"],
            stats.completedByTool["pdf-merge"],
          )}
        />
        <StatTile label={s.failed} value={String(stats.failedCount)} />
      </dl>
      <div className="space-y-1">
        <Note>{s.rule}</Note>
        {stats.legacyCompletedCount > 0 ? (
          <Note>{s.legacy(stats.legacyCompletedCount)}</Note>
        ) : null}
      </div>
    </Card>
  );
}
