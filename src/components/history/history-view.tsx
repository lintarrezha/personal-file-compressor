"use client";

import Link from "next/link";
import { Clock, Trash2 } from "lucide-react";
import { ConfirmButton } from "@/components/common/confirm-button";
import { HistoryStats } from "@/components/history/history-stats";
import { Badge } from "@/components/ui/badge";
import { Button, buttonStyles } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useHistory } from "@/hooks/use-history";
import { useLanguage } from "@/hooks/use-language";
import { formatBytes, formatDateTime, reductionPercent } from "@/lib/file/formatter";

export function HistoryView() {
  const { records, remove, clear } = useHistory();
  const { t, language } = useLanguage();
  const h = t.history;

  if (records.length === 0) {
    return (
      <Card className="flex flex-col items-center px-6 py-16 text-center">
        <span className="mb-4 grid size-11 place-items-center rounded-full bg-surface text-muted-foreground">
          <Clock className="size-5" aria-hidden="true" />
        </span>
        <h2 className="text-base font-medium">{h.emptyTitle}</h2>
        <p className="mt-1 max-w-sm text-sm text-muted-foreground">
          {h.emptyBody}
        </p>
        <Link href="/image" className={buttonStyles("secondary", "md", "mt-6")}>
          {h.goToImage}
        </Link>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      <HistoryStats records={records} />

      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          {h.stored(records.length)}
        </p>
        <ConfirmButton
          label={h.clear}
          confirmLabel={h.confirmClear}
          onConfirm={clear}
        />
      </div>

      <Card>
        <ul className="divide-y">
          {records.map((record) => {
            const reduction = reductionPercent(record.originalSize, record.outputSize);
            return (
              <li key={record.id} className="flex items-center gap-3 p-4">
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium" title={record.fileName}>
                    {record.fileName}
                  </p>
                  <dl className="mt-0.5 flex flex-wrap gap-x-4 gap-y-0.5 text-xs text-muted-foreground">
                    <div><dt className="sr-only">{h.format}</dt><dd>{record.format}</dd></div>
                    <div><dt className="sr-only">{h.originalSize}</dt><dd>{formatBytes(record.originalSize)}</dd></div>
                    <div>
                      <dt className="sr-only">{h.outputSize}</dt>
                      <dd>{record.outputSize === null ? h.noOutput : formatBytes(record.outputSize)}</dd>
                    </div>
                    {reduction !== null ? (
                      <div>
                        <dt className="sr-only">{h.reduction}</dt>
                        <dd>
                          {reduction >= 0
                            ? t.results.smaller(reduction)
                            : t.results.larger(Math.abs(reduction))}
                        </dd>
                      </div>
                    ) : null}
                    <div><dt className="sr-only">{h.date}</dt>
                      <dd>{formatDateTime(record.processedAt, language, t.common.unknownDate)}</dd></div>
                  </dl>
                </div>
                <Badge tone={record.status === "completed" ? "success" : record.status === "failed" ? "error" : "neutral"}>
                  {t.status[record.status]}
                </Badge>
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label={h.deleteRecord(record.fileName)}
                  onClick={() => remove(record.id)}
                >
                  <Trash2 className="size-4" aria-hidden="true" />
                </Button>
              </li>
            );
          })}
        </ul>
      </Card>
    </div>
  );
}
