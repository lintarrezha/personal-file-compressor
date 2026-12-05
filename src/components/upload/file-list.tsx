"use client";

import { useState, type ReactNode } from "react";
import { ArrowDown, ArrowUp, FileText, GripVertical, Loader2, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useLanguage } from "@/hooks/use-language";
import { translateMessage } from "@/i18n/message";
import { formatBytes, getExtension } from "@/lib/file/formatter";
import { cn } from "@/lib/utils/cn";
import type { FileItem, ProcessingStatus } from "@/types/file";

function statusTone(status: ProcessingStatus) {
  if (status === "completed") return "success";
  if (status === "failed") return "error";
  return "neutral";
}

interface FileListProps {
  items: readonly FileItem[];
  onRemove: (id: string) => void;
  onClear: () => void;
  // When provided, up/down buttons are shown (used by the PDF Merger).
  onMove?: (id: string, direction: -1 | 1) => void;
  // When provided, rows can also be dragged to a new position (mouse only;
  // the up/down buttons work with keyboard and touch).
  onReorder?: (id: string, toIndex: number) => void;
  // Turns off remove / clear / move (for example while files are processing).
  disabled?: boolean;
  // Extra content under the file details and extra buttons before "remove".
  renderDetails?: (item: FileItem) => ReactNode;
  renderActions?: (item: FileItem) => ReactNode;
}

export function FileList({
  items,
  onRemove,
  onClear,
  onMove,
  onReorder,
  disabled = false,
  renderDetails,
  renderActions,
}: FileListProps) {
  const { t } = useLanguage();
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [overIndex, setOverIndex] = useState<number | null>(null);
  const canDrag = Boolean(onReorder) && !disabled;

  if (items.length === 0) return null;

  return (
    <Card>
      <div className="flex items-center justify-between border-b px-4 py-3">
        <h2 className="text-sm font-semibold">
          {t.upload.filesCount(items.length)}
        </h2>
        <Button variant="ghost" size="sm" onClick={onClear} disabled={disabled}>
          {t.upload.clearAll}
        </Button>
      </div>

      <ul className="divide-y">
        {items.map((item, index) => (
          <li
            key={item.id}
            draggable={canDrag}
            onDragStart={(event) => {
              if (!canDrag) return;
              setDraggingId(item.id);
              event.dataTransfer.effectAllowed = "move";
              event.dataTransfer.setData("text/plain", item.id); // Firefox needs this
            }}
            onDragOver={(event) => {
              if (draggingId === null) return;
              event.preventDefault();
              event.dataTransfer.dropEffect = "move";
              setOverIndex(index);
            }}
            onDrop={(event) => {
              if (draggingId === null) return;
              event.preventDefault();
              onReorder?.(draggingId, index);
              setDraggingId(null);
              setOverIndex(null);
            }}
            onDragEnd={() => {
              setDraggingId(null);
              setOverIndex(null);
            }}
            className={cn(
              "flex items-center gap-3 p-4",
              draggingId === item.id && "opacity-40",
              draggingId !== null && draggingId !== item.id && overIndex === index && "bg-surface",
            )}
          >
            {canDrag ? (
              <GripVertical
                className="-ml-1 hidden size-4 shrink-0 cursor-grab text-muted-foreground sm:block"
                aria-hidden="true"
              />
            ) : null}
            {item.originalPreview ? (
              // A plain <img> is intentional: the source is a temporary local
              // Object URL, which next/image cannot optimise.
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={item.originalPreview}
                alt=""
                className="size-12 shrink-0 rounded-lg border object-cover"
              />
            ) : (
              <span className="grid size-12 shrink-0 place-items-center rounded-lg border bg-surface text-muted-foreground">
                <FileText className="size-5" aria-hidden="true" />
              </span>
            )}

            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium" title={item.name}>
                {item.name}
              </p>
              <dl className="mt-0.5 flex flex-wrap gap-x-4 gap-y-0.5 text-xs text-muted-foreground">
                <div className="flex gap-1">
                  <dt className="sr-only">{t.upload.format}</dt>
                  <dd>{item.kind === "pdf" ? "PDF" : getExtension(item.name).toUpperCase()}</dd>
                </div>
                <div className="flex gap-1">
                  <dt className="sr-only">{t.upload.size}</dt>
                  <dd>{formatBytes(item.originalSize)}</dd>
                </div>
                {item.kind === "pdf" ? (
                  <div className="flex gap-1">
                    <dt className="sr-only">{t.upload.pages}</dt>
                    <dd>
                      {item.pageCount !== null
                        ? t.upload.pagesCount(item.pageCount)
                        : item.error
                          ? t.upload.pagesUnavailable
                          : t.upload.readingDetails}
                    </dd>
                  </div>
                ) : null}
                {item.kind === "image" ? (
                  <div className="flex gap-1">
                    <dt className="sr-only">{t.upload.dimensions}</dt>
                    <dd>
                      {item.width !== null && item.height !== null
                        ? `${item.width} × ${item.height} px`
                        : item.error
                          ? t.upload.dimensionsUnavailable
                          : t.upload.readingDetails}
                    </dd>
                  </div>
                ) : null}
              </dl>
              {item.error ? (
                <p className="mt-1 text-xs text-error">
                  {translateMessage(item.error, t)}
                </p>
              ) : null}
              {renderDetails?.(item)}
            </div>

            <Badge tone={statusTone(item.status)} className="hidden gap-1 sm:inline-flex">
              {item.status === "processing" ? (
                <Loader2 className="size-3 animate-spin" aria-hidden="true" />
              ) : null}
              {t.status[item.status]}
            </Badge>

            <div className="flex shrink-0 items-center">
              {renderActions?.(item)}
              {onMove ? (
                <>
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label={t.upload.moveUp(item.name)}
                    disabled={disabled || index === 0}
                    onClick={() => onMove(item.id, -1)}
                  >
                    <ArrowUp className="size-4" aria-hidden="true" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label={t.upload.moveDown(item.name)}
                    disabled={disabled || index === items.length - 1}
                    onClick={() => onMove(item.id, 1)}
                  >
                    <ArrowDown className="size-4" aria-hidden="true" />
                  </Button>
                </>
              ) : null}
              <Button
                variant="ghost"
                size="icon"
                aria-label={t.upload.remove(item.name)}
                disabled={disabled}
                onClick={() => onRemove(item.id)}
              >
                <Trash2 className="size-4" aria-hidden="true" />
              </Button>
            </div>
          </li>
        ))}
      </ul>
    </Card>
  );
}
