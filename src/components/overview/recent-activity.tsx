"use client";

import Link from "next/link";
import { Clock } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { useHistory } from "@/hooks/use-history";
import { useLanguage } from "@/hooks/use-language";
import { formatBytes, formatDateTime } from "@/lib/file/formatter";

export function RecentActivity() {
  const { records } = useHistory();
  const { t, language } = useLanguage();
  const recent = records.slice(0, 5);

  return (
    <Card className="p-5">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-sm font-semibold">{t.overview.recent.title}</h2>
        {recent.length > 0 ? (
          <Link href="/history" className="text-sm text-muted-foreground hover:text-foreground">
            {t.overview.recent.viewAll}
          </Link>
        ) : null}
      </div>

      {recent.length === 0 ? (
        <div className="flex items-start gap-3 text-sm text-muted-foreground">
          <Clock className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          <p>{t.overview.recent.empty}</p>
        </div>
      ) : (
        <ul className="divide-y">
          {recent.map((record) => (
            <li key={record.id} className="flex items-center gap-3 py-2.5">
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">{record.fileName}</p>
                <p className="text-xs text-muted-foreground">
                  {formatBytes(record.originalSize)} ·{" "}
                  {formatDateTime(record.processedAt, language, t.common.unknownDate)}
                </p>
              </div>
              <Badge tone={record.status === "completed" ? "success" : "neutral"}>
                {t.status[record.status]}
              </Badge>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
