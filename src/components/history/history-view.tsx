"use client";

import Link from "next/link";
import { Clock, Trash2 } from "lucide-react";
import { ConfirmButton } from "@/components/common/confirm-button";
import { Badge } from "@/components/ui/badge";
import { Button, buttonStyles } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useHistory } from "@/hooks/use-history";
import { formatBytes, formatDateTime, reductionPercent } from "@/lib/file/formatter";

export function HistoryView() {
  const { records, remove, clear } = useHistory();

  if (records.length === 0) {
    return (
      <Card className="flex flex-col items-center px-6 py-16 text-center">
        <span className="mb-4 grid size-11 place-items-center rounded-full bg-surface text-muted-foreground">
          <Clock className="size-5" aria-hidden="true" />
        </span>
        <h2 className="text-base font-medium">No history yet</h2>
        <p className="mt-1 max-w-sm text-sm text-muted-foreground">
          After you process a file, its name, sizes and date appear here. File
          contents are never saved.
        </p>
        <Link href="/image" className={buttonStyles("secondary", "md", "mt-6")}>
          Go to Image Compressor
        </Link>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          {records.length} record{records.length === 1 ? "" : "s"} stored on this device
        </p>
        <ConfirmButton
          label="Clear history"
          confirmLabel="Yes, clear all"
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
                    <div><dt className="sr-only">Format</dt><dd>{record.format}</dd></div>
                    <div><dt className="sr-only">Original size</dt><dd>{formatBytes(record.originalSize)}</dd></div>
                    <div>
                      <dt className="sr-only">Output size</dt>
                      <dd>{record.outputSize === null ? "No output" : formatBytes(record.outputSize)}</dd>
                    </div>
                    {reduction !== null ? (
                      <div>
                        <dt className="sr-only">Reduction</dt>
                        <dd>
                          {reduction >= 0
                            ? `${reduction}% smaller`
                            : `${Math.abs(reduction)}% larger`}
                        </dd>
                      </div>
                    ) : null}
                    <div><dt className="sr-only">Date</dt><dd>{formatDateTime(record.processedAt)}</dd></div>
                  </dl>
                </div>
                <Badge tone={record.status === "completed" ? "success" : record.status === "failed" ? "error" : "neutral"}>
                  {record.status}
                </Badge>
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label={`Delete record for ${record.fileName}`}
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
