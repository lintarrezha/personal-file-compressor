import { ArrowDown, ArrowUp, FileText, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { formatBytes, getExtension } from "@/lib/file/formatter";
import type { FileItem, ProcessingStatus } from "@/types/file";

const STATUS_LABEL: Record<ProcessingStatus, string> = {
  idle: "Added",
  queued: "Queued",
  processing: "Processing",
  completed: "Completed",
  failed: "Failed",
  cancelled: "Cancelled",
};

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
}

export function FileList({ items, onRemove, onClear, onMove }: FileListProps) {
  if (items.length === 0) return null;

  return (
    <Card>
      <div className="flex items-center justify-between border-b px-4 py-3">
        <h2 className="text-sm font-semibold">
          {items.length === 1 ? "1 file" : `${items.length} files`}
        </h2>
        <Button variant="ghost" size="sm" onClick={onClear}>
          Clear all
        </Button>
      </div>

      <ul className="divide-y">
        {items.map((item, index) => (
          <li key={item.id} className="flex items-center gap-3 p-4">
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
                  <dt className="sr-only">Format</dt>
                  <dd>{item.kind === "pdf" ? "PDF" : getExtension(item.name).toUpperCase()}</dd>
                </div>
                <div className="flex gap-1">
                  <dt className="sr-only">Size</dt>
                  <dd>{formatBytes(item.originalSize)}</dd>
                </div>
                {item.kind === "image" ? (
                  <div className="flex gap-1">
                    <dt className="sr-only">Dimensions</dt>
                    <dd>
                      {item.width !== null && item.height !== null
                        ? `${item.width} × ${item.height} px`
                        : item.error
                          ? "Dimensions unavailable"
                          : "Reading details…"}
                    </dd>
                  </div>
                ) : null}
              </dl>
              {item.error ? (
                <p className="mt-1 text-xs text-error">{item.error}</p>
              ) : null}
            </div>

            <Badge tone={statusTone(item.status)} className="hidden sm:inline-flex">
              {STATUS_LABEL[item.status]}
            </Badge>

            <div className="flex shrink-0 items-center">
              {onMove ? (
                <>
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label={`Move ${item.name} up`}
                    disabled={index === 0}
                    onClick={() => onMove(item.id, -1)}
                  >
                    <ArrowUp className="size-4" aria-hidden="true" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label={`Move ${item.name} down`}
                    disabled={index === items.length - 1}
                    onClick={() => onMove(item.id, 1)}
                  >
                    <ArrowDown className="size-4" aria-hidden="true" />
                  </Button>
                </>
              ) : null}
              <Button
                variant="ghost"
                size="icon"
                aria-label={`Remove ${item.name}`}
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
