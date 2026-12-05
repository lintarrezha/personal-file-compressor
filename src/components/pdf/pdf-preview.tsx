"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useLanguage } from "@/hooks/use-language";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { openPdf } from "@/lib/pdf/pdfjs";

type Source = "original" | "compressed";
type RenderState = { key: string; error?: string } | null;

const PREVIEW_WIDTH = 720; // CSS pixels

export interface PreviewSource {
  blob: Blob;
  pageCount: number;
}

// Shows one page at a time. When a second version is given (for example the
// compressed file), you can switch between the two. Everything is drawn locally.
export function PdfPreview({
  title,
  original,
  compressed = null,
  onClose,
}: {
  title: string;
  original: PreviewSource;
  compressed?: PreviewSource | null;
  onClose: () => void;
}) {
  const { t } = useLanguage();
  const text = t.pdfPreview;
  const [source, setSource] = useState<Source>("original");
  const [page, setPage] = useState(1);
  const [state, setState] = useState<RenderState>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const current = source === "compressed" && compressed ? compressed : original;
  const blob = current.blob;
  const pageCount = current.pageCount;
  const key = `${source}-${page}`;

  useEffect(() => {
    let cancelled = false;
    let closeDocument: (() => Promise<void>) | null = null;

    async function draw() {
      try {
        const opened = await openPdf(blob, false);
        closeDocument = opened.close;
        if (cancelled) return;

        const pdfPage = await opened.pdf.getPage(page);
        const canvas = canvasRef.current;
        if (!canvas || cancelled) return;

        const base = pdfPage.getViewport({ scale: 1 });
        const ratio = window.devicePixelRatio || 1;
        const viewport = pdfPage.getViewport({
          scale: (PREVIEW_WIDTH * ratio) / base.width,
        });
        canvas.width = Math.ceil(viewport.width);
        canvas.height = Math.ceil(viewport.height);
        await pdfPage.render({
          canvas,
          viewport,
          background: "rgb(255,255,255)",
        }).promise;
        if (!cancelled) setState({ key });
      } catch {
        if (!cancelled) setState({ key, error: "failed" });
      }
    }
    void draw();

    return () => {
      cancelled = true;
      void closeDocument?.(); // free the document when the page changes
    };
  }, [blob, page, key]);

  const loading = state?.key !== key;

  return (
    <Card className="p-4">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <h2 className="min-w-0 truncate text-sm font-semibold">{text.title(title)}</h2>
        <div className="flex items-center gap-2">
          {compressed ? (
            <div className="w-56">
              <SegmentedControl<Source>
                label={text.version}
                value={source}
                options={[
                  { value: "original", label: text.original },
                  { value: "compressed", label: text.compressed },
                ]}
                onChange={(next) => {
                  setSource(next);
                  setPage(1);
                }}
              />
            </div>
          ) : null}
          <Button variant="ghost" size="icon" aria-label={text.close} onClick={onClose}>
            <X className="size-4" aria-hidden="true" />
          </Button>
        </div>
      </div>

      <div className="relative mx-auto w-full max-w-3xl overflow-auto rounded-lg border bg-surface p-2">
        {/* A new canvas for every page, so two drawings never share one. */}
        <canvas
          key={key}
          ref={canvasRef}
          aria-label={text.canvasAria(page, pageCount)}
          className="mx-auto h-auto max-w-full bg-white"
          style={{ opacity: loading ? 0.4 : 1 }}
        />
        {state?.error && state.key === key ? (
          <p className="absolute inset-0 grid place-items-center text-sm text-error">
            {text.pageError}
          </p>
        ) : null}
      </div>

      <div className="mt-3 flex items-center justify-center gap-3">
        <Button
          variant="secondary"
          size="icon"
          aria-label={text.previous}
          disabled={page <= 1}
          onClick={() => setPage((current) => Math.max(1, current - 1))}
        >
          <ChevronLeft className="size-4" aria-hidden="true" />
        </Button>
        <p className="text-sm tabular-nums text-muted-foreground" role="status">
          {text.pageOf(page, pageCount)}
        </p>
        <Button
          variant="secondary"
          size="icon"
          aria-label={text.next}
          disabled={page >= pageCount}
          onClick={() => setPage((current) => Math.min(pageCount, current + 1))}
        >
          <ChevronRight className="size-4" aria-hidden="true" />
        </Button>
      </div>
    </Card>
  );
}
