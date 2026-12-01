"use client";

import { Download, Eye } from "lucide-react";
import { isNotSmaller } from "@/components/image/image-result";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { downloadBlob } from "@/lib/file/download";
import { formatBytes, reductionPercent } from "@/lib/file/formatter";
import type { FileItem } from "@/types/file";

// Extra information shown under a PDF after it has been compressed.
export function PdfResultDetails({ item }: { item: FileItem }) {
  const output = item.output;
  if (!output) return null;

  const percent = reductionPercent(item.originalSize, output.blob.size);
  const notSmaller = isNotSmaller(item);
  // Smaller, but by so little that it is not worth mentioning as a success.
  const negligible = !notSmaller && percent !== null && percent < 2;

  return (
    <div className="mt-2 space-y-1.5 text-xs">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <span className="font-medium text-foreground">
          {formatBytes(item.originalSize)} to {formatBytes(output.blob.size)}
        </span>
        {percent !== null ? (
          <Badge tone={notSmaller ? "error" : "success"}>
            {notSmaller ? `${Math.abs(percent)}% larger` : `${percent}% smaller`}
          </Badge>
        ) : null}
        {output.pageCount ? (
          <span className="text-muted-foreground">
            {output.pageCount} page{output.pageCount === 1 ? "" : "s"}
          </span>
        ) : null}
      </div>

      {notSmaller ? (
        <div className="space-y-1.5">
          <p className="flex flex-wrap items-center gap-2 text-error">
            The result is not smaller than the original.
            <Button
              variant="secondary"
              size="sm"
              onClick={() => downloadBlob(item.file, item.name)}
            >
              Keep original
            </Button>
          </p>
          <p className="text-muted-foreground">
            This PDF is already well optimized. Visual compression can make it
            smaller, but it turns pages into pictures.
          </p>
        </div>
      ) : null}

      {negligible ? (
        <p className="text-muted-foreground">
          Almost nothing was saved. Visual compression can make it smaller, but
          it turns pages into pictures.
        </p>
      ) : null}

      {output.note ? <p className="text-muted-foreground">{output.note}</p> : null}
    </div>
  );
}

// Buttons shown at the right of a compressed PDF.
export function PdfResultActions({
  item,
  onPreview,
}: {
  item: FileItem;
  onPreview: (id: string) => void;
}) {
  const output = item.output;
  if (!output) return null;
  return (
    <>
      <Button
        variant="ghost"
        size="icon"
        aria-label={`Preview ${item.name}`}
        onClick={() => onPreview(item.id)}
      >
        <Eye className="size-4" aria-hidden="true" />
      </Button>
      <Button
        variant="ghost"
        size="icon"
        aria-label={`Download compressed ${item.name}`}
        onClick={() => downloadBlob(output.blob, output.fileName)}
      >
        <Download className="size-4" aria-hidden="true" />
      </Button>
    </>
  );
}
