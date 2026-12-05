"use client";

import { Columns2, Download } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/hooks/use-language";
import { translateMessage } from "@/i18n/message";
import { downloadBlob } from "@/lib/file/download";
import { formatBytes, reductionPercent } from "@/lib/file/formatter";
import type { FileItem } from "@/types/file";

// A result is "not smaller" when it is the same size or larger.
export function isNotSmaller(item: FileItem): boolean {
  return item.output !== null && item.output.blob.size >= item.originalSize;
}

// Extra information shown under a file after it has been compressed.
export function ImageResultDetails({ item }: { item: FileItem }) {
  const { t } = useLanguage();
  const tool = t.imageTool;
  const output = item.output;
  if (!output) return null;

  const percent = reductionPercent(item.originalSize, output.blob.size);
  const notSmaller = isNotSmaller(item);
  const resized =
    output.width !== null &&
    output.height !== null &&
    (output.width !== item.width || output.height !== item.height);

  return (
    <div className="mt-2 space-y-1.5 text-xs">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <span className="font-medium text-foreground">
          {t.results.sizeChange(formatBytes(item.originalSize), formatBytes(output.blob.size))}
        </span>
        {percent !== null ? (
          <Badge tone={notSmaller ? "error" : "success"}>
            {notSmaller ? t.results.larger(Math.abs(percent)) : t.results.smaller(percent)}
          </Badge>
        ) : null}
        <span className="text-muted-foreground">{output.formatLabel}</span>
        {resized ? (
          <span className="text-muted-foreground">
            {tool.resizedTo(output.width ?? 0, output.height ?? 0)}
          </span>
        ) : null}
      </div>

      {notSmaller ? (
        <div className="space-y-1.5">
          <p className="flex flex-wrap items-center gap-2 text-error">
            {tool.notSmaller}
            <Button
              variant="secondary"
              size="sm"
              onClick={() => downloadBlob(item.file, item.name)}
            >
              {t.results.keepOriginal}
            </Button>
          </p>
          <p className="text-muted-foreground">
            {output.formatLabel === "PNG" ? tool.pngOptimized : tool.alreadyCompressed}
          </p>
        </div>
      ) : null}

      {output.targetMet === false ? (
        <p className="text-muted-foreground">
          {tool.targetNotReached}
        </p>
      ) : null}
      {output.targetMet === true ? (
        <p className="text-muted-foreground">{tool.targetReached}</p>
      ) : null}
      {output.note ? (
        <p className="text-muted-foreground">{translateMessage(output.note, t)}</p>
      ) : null}
    </div>
  );
}

// Buttons shown at the right of a compressed file.
export function ImageResultActions({
  item,
  onCompare,
}: {
  item: FileItem;
  onCompare: (id: string) => void;
}) {
  const { t } = useLanguage();
  const output = item.output;
  if (!output) return null;
  return (
    <>
      <Button
        variant="ghost"
        size="icon"
        aria-label={t.imageTool.compareAria(item.name)}
        onClick={() => onCompare(item.id)}
      >
        <Columns2 className="size-4" aria-hidden="true" />
      </Button>
      <Button
        variant="ghost"
        size="icon"
        aria-label={t.results.downloadCompressed(item.name)}
        onClick={() => downloadBlob(output.blob, output.fileName)}
      >
        <Download className="size-4" aria-hidden="true" />
      </Button>
    </>
  );
}
