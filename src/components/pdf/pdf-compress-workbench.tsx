"use client";

import { useState } from "react";
import { AlertTriangle } from "lucide-react";
import { isNotSmaller } from "@/components/image/image-result";
import { PdfPreview } from "@/components/pdf/pdf-preview";
import { PdfResultActions, PdfResultDetails } from "@/components/pdf/pdf-result";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { SelectField } from "@/components/ui/select-field";
import { Dropzone } from "@/components/upload/dropzone";
import { FileList } from "@/components/upload/file-list";
import { RejectedNotice } from "@/components/upload/rejected-notice";
import { getAcceptString } from "@/config/files";
import {
  PDF_DPI_OPTIONS,
  PDF_LEVEL_OPTIONS,
  PDF_MODE_OPTIONS,
  VISUAL_COMPRESSION_WARNING,
} from "@/config/preferences";
import { useWorkspaceFiles } from "@/hooks/use-file-upload";
import { usePdfProcessing } from "@/hooks/use-pdf-processing";
import { usePreferences } from "@/hooks/use-preferences";
import { downloadMany } from "@/lib/file/download";
import { formatBytes } from "@/lib/file/formatter";
import type { PdfSettings } from "@/types/pdf";

export function PdfCompressWorkbench() {
  const { items, rejected, addFiles, removeFile, clear, dismissRejected } =
    useWorkspaceFiles("pdf-compress");
  const { preferences } = usePreferences();
  const { job, start, cancel } = usePdfProcessing();
  const running = job.running;

  // Settings start from the saved defaults. Only what the user changes here is
  // kept in `changes`, so a later change in Settings is still picked up.
  const [changes, setChanges] = useState<Partial<PdfSettings>>({});
  const settings: PdfSettings = {
    mode: preferences.pdf.mode,
    level: preferences.pdf.level,
    visualDpi: preferences.pdf.visualDpi,
    removeMetadata: true,
    ...changes,
  };
  const isVisual = settings.mode === "visual";

  const [confirmingVisual, setConfirmingVisual] = useState(false);
  const [previewId, setPreviewId] = useState<string | null>(null);
  const previewItem = items.find((item) => item.id === previewId) ?? null;

  // Files that failed to open (password, damaged) are never processed.
  const readyItems = items.filter((item) => item.error === null && item.pageCount !== null);
  const stillReading = items.some((item) => item.error === null && item.pageCount === null);

  const completed = items.filter((item) => item.output !== null);
  const totalOriginal = completed.reduce((sum, item) => sum + item.originalSize, 0);
  const totalOutput = completed.reduce(
    (sum, item) => sum + (isNotSmaller(item) ? item.originalSize : (item.outputSize ?? 0)),
    0,
  );

  function changeSettings(patch: Partial<PdfSettings>) {
    setChanges((previous) => ({ ...previous, ...patch }));
    setConfirmingVisual(false);
  }

  function handleCompressClick() {
    // Visual compression changes the document, so ask first.
    if (isVisual) setConfirmingVisual(true);
    else void start(items, settings);
  }

  async function handleDownloadAll() {
    // Files that came out larger are downloaded as the original instead.
    await downloadMany(
      completed.map((item) =>
        isNotSmaller(item)
          ? { blob: item.file as Blob, fileName: item.name }
          : { blob: item.output!.blob, fileName: item.output!.fileName },
      ),
    );
  }

  const overall = job.total > 0 ? (job.finished + job.fraction) / job.total : 0;

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
      <div className="space-y-4">
        <Dropzone
          title="Drop your PDF files here"
          hint="or browse your device"
          formats="PDF, up to 100 MB each"
          accept={getAcceptString("pdf")}
          disabled={running}
          onFiles={(files) => void addFiles(files)}
        />
        <RejectedNotice rejected={rejected} onDismiss={dismissRejected} />

        {previewItem ? (
          <PdfPreview
            key={previewItem.id}
            title={previewItem.name}
            original={{ blob: previewItem.file, pageCount: previewItem.pageCount ?? 1 }}
            compressed={
              previewItem.output
                ? {
                    blob: previewItem.output.blob,
                    pageCount: previewItem.output.pageCount ?? previewItem.pageCount ?? 1,
                  }
                : null
            }
            onClose={() => setPreviewId(null)}
          />
        ) : null}

        <FileList
          items={items}
          onRemove={removeFile}
          onClear={clear}
          disabled={running}
          renderDetails={(item) => <PdfResultDetails item={item} />}
          renderActions={(item) => (
            <>
              {item.pageCount !== null && item.output === null ? (
                <PdfPreviewButton item={item} onPreview={setPreviewId} />
              ) : null}
              <PdfResultActions item={item} onPreview={setPreviewId} />
            </>
          )}
        />
      </div>

      <Card className="h-fit p-5">
        <h2 className="mb-4 text-sm font-semibold">Compression settings</h2>

        <fieldset disabled={running} className="space-y-5">
          <legend className="sr-only">Compression settings</legend>

          <div className="space-y-2">
            <p className="text-sm font-medium">Mode</p>
            <SegmentedControl
              label="Compression mode"
              value={settings.mode}
              options={PDF_MODE_OPTIONS}
              onChange={(mode) => changeSettings({ mode })}
            />
            <p className="text-xs text-muted-foreground">
              {isVisual
                ? "Draws every page as a picture and builds a new PDF. Can shrink files a lot."
                : "Keeps text, links and page size. Pictures inside the PDF are recompressed."}
            </p>
          </div>

          <div className="space-y-2">
            <p className="text-sm font-medium">Level</p>
            <SegmentedControl
              label="Compression level"
              value={settings.level}
              options={PDF_LEVEL_OPTIONS}
              onChange={(level) => changeSettings({ level })}
            />
            <p className="text-xs text-muted-foreground">
              Low keeps more picture quality. High makes smaller files.
            </p>
          </div>

          <SelectField
            label="Resolution for Visual compression"
            value={settings.visualDpi}
            options={PDF_DPI_OPTIONS}
            disabled={!isVisual}
            onChange={(visualDpi) => changeSettings({ visualDpi })}
          />

          <label className="flex items-start gap-2 text-sm">
            <input
              type="checkbox"
              checked={settings.removeMetadata}
              disabled={isVisual}
              onChange={(event) => changeSettings({ removeMetadata: event.target.checked })}
              className="mt-0.5 size-4 cursor-pointer accent-primary disabled:cursor-not-allowed"
            />
            <span>
              Remove document metadata
              <span className="block text-xs text-muted-foreground">
                Title, author, creator and dates. Visual compression never keeps them.
              </span>
            </span>
          </label>
        </fieldset>

        {isVisual ? (
          <p className="mt-5 flex items-start gap-2 rounded-control border border-error/30 bg-error/5 p-3 text-xs text-muted-foreground">
            <AlertTriangle className="mt-0.5 size-4 shrink-0 text-error" aria-hidden="true" />
            <span>{VISUAL_COMPRESSION_WARNING}</span>
          </p>
        ) : null}

        <div className="mt-5 space-y-3">
          {running ? (
            <>
              <p className="text-sm" role="status">
                File {Math.min(job.finished + 1, job.total)} of {job.total}
                {job.label ? `: ${job.label}` : ""}
              </p>
              <Progress value={overall} label="PDF compression progress" />
              <Button variant="secondary" className="w-full" onClick={cancel}>
                Cancel
              </Button>
            </>
          ) : confirmingVisual ? (
            <div className="space-y-3 rounded-control border p-3" role="alertdialog" aria-label="Confirm Visual compression">
              <p className="text-sm font-medium">Convert pages to pictures?</p>
              <p className="text-xs text-muted-foreground">
                The result will not have selectable text, links or forms. Your
                original file is not changed.
              </p>
              <div className="flex gap-2">
                <Button
                  className="flex-1"
                  onClick={() => {
                    setConfirmingVisual(false);
                    void start(items, settings);
                  }}
                >
                  Continue
                </Button>
                <Button variant="secondary" onClick={() => setConfirmingVisual(false)}>
                  Cancel
                </Button>
              </div>
            </div>
          ) : (
            <Button
              className="w-full"
              disabled={readyItems.length === 0 || stillReading}
              onClick={handleCompressClick}
            >
              {stillReading
                ? "Reading files…"
                : readyItems.length === 0
                  ? "Compress PDFs"
                  : `Compress ${readyItems.length} PDF${readyItems.length === 1 ? "" : "s"}`}
            </Button>
          )}

          {!running && completed.length > 0 ? (
            <>
              <p className="text-sm text-muted-foreground" role="status">
                {formatBytes(totalOriginal)} to {formatBytes(totalOutput)} across{" "}
                {completed.length} file{completed.length === 1 ? "" : "s"}.
              </p>
              <Button variant="secondary" className="w-full" onClick={() => void handleDownloadAll()}>
                Download all ({completed.length})
              </Button>
              <p className="text-xs text-muted-foreground">
                Files are saved one by one. Any file that did not get smaller is
                saved as the original.
              </p>
            </>
          ) : null}
        </div>
      </Card>
    </div>
  );
}

// Preview button for a PDF that has not been compressed yet.
function PdfPreviewButton({
  item,
  onPreview,
}: {
  item: { id: string; name: string };
  onPreview: (id: string) => void;
}) {
  return (
    <Button
      variant="ghost"
      size="sm"
      aria-label={`Preview ${item.name}`}
      onClick={() => onPreview(item.id)}
    >
      Preview
    </Button>
  );
}
