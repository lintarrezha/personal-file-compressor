"use client";

import { useState } from "react";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useLanguage } from "@/hooks/use-language";
import { formatBytes } from "@/lib/file/formatter";
import type { FileItem } from "@/types/file";

// Shows the original and the compressed picture on top of each other.
// The slider decides how much of the original is visible.
export function BeforeAfter({
  item,
  onClose,
}: {
  item: FileItem;
  onClose: () => void;
}) {
  const { t } = useLanguage();
  const tool = t.imageTool;
  const [position, setPosition] = useState(50);
  const output = item.output;
  if (!output || !item.originalPreview || !item.outputPreview) return null;

  const aspect = `${output.width ?? item.width ?? 4} / ${output.height ?? item.height ?? 3}`;

  return (
    <Card className="p-4">
      <div className="mb-3 flex items-center justify-between gap-3">
        <h2 className="truncate text-sm font-semibold">{tool.compareTitle(item.name)}</h2>
        <Button variant="ghost" size="icon" aria-label={tool.closeComparison} onClick={onClose}>
          <X className="size-4" aria-hidden="true" />
        </Button>
      </div>

      <div
        className="relative mx-auto w-full max-w-3xl overflow-hidden rounded-lg border bg-surface"
        style={{ aspectRatio: aspect, maxHeight: "60vh" }}
      >
        {/* Plain <img> on purpose: sources are temporary local Object URLs. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={item.outputPreview}
          alt={tool.compressedAlt}
          className="absolute inset-0 size-full object-contain"
        />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={item.originalPreview}
          alt={tool.originalAlt}
          className="absolute inset-0 size-full object-contain"
          style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}
        />
        <div
          className="pointer-events-none absolute inset-y-0 w-0.5 bg-foreground/70"
          style={{ left: `${position}%` }}
          aria-hidden="true"
        />
      </div>

      <div className="mx-auto mt-3 max-w-3xl space-y-2">
        <input
          type="range"
          min={0}
          max={100}
          value={position}
          onChange={(event) => setPosition(Number(event.target.value))}
          aria-label={tool.comparisonPosition}
          className="w-full cursor-pointer accent-primary"
        />
        <div className="flex justify-between text-xs text-muted-foreground">
          <span>{tool.originalSize(formatBytes(item.originalSize))}</span>
          <span>{tool.compressedSize(formatBytes(output.blob.size))}</span>
        </div>
      </div>
    </Card>
  );
}
