"use client";

import { Download, Eye } from "lucide-react";
import { isNotSmaller } from "@/components/image/image-result";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/hooks/use-language";
import { translateMessage } from "@/i18n/message";
import { downloadBlob } from "@/lib/file/download";
import { formatBytes, reductionPercent } from "@/lib/file/formatter";
import type { FileItem } from "@/types/file";

// Extra information shown under a PDF after it has been compressed.
export function PdfResultDetails({ item }: { item: FileItem }) {
  const { t } = useLanguage();
  const tool = t.pdfTool;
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
          {t.results.sizeChange(formatBytes(item.originalSize), formatBytes(output.blob.size))}
        </span>
        {percent !== null ? (
          <Badge tone={notSmaller ? "error" : "success"}>
            {notSmaller ? t.results.larger(Math.abs(percent)) : t.results.smaller(percent)}
          </Badge>
        ) : null}
        {output.pageCount ? (
          <span className="text-muted-foreground">
            {t.upload.pagesCount(output.pageCount)}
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
            {tool.alreadyOptimized}
          </p>
        </div>
      ) : null}

      {negligible ? (
        <p className="text-muted-foreground">
          {tool.negligible}
        </p>
      ) : null}

      {output.note ? (
        <p className="text-muted-foreground">{translateMessage(output.note, t)}</p>
      ) : null}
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
  const { t } = useLanguage();
  const output = item.output;
  if (!output) return null;
  return (
    <>
      <Button
        variant="ghost"
        size="icon"
        aria-label={t.pdfTool.previewAria(item.name)}
        onClick={() => onPreview(item.id)}
      >
        <Eye className="size-4" aria-hidden="true" />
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
