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
import { FILE_RULES, MAX_ZIP_TOTAL_BYTES, getAcceptString } from "@/config/files";
import {
  PDF_DPI_OPTIONS,
  PDF_LEVEL_OPTIONS,
  PDF_MODE_OPTIONS,
} from "@/config/preferences";
import { useWorkspaceFiles } from "@/hooks/use-file-upload";
import { useLanguage } from "@/hooks/use-language";
import { useLeaveWarning } from "@/hooks/use-leave-warning";
import { usePdfProcessing } from "@/hooks/use-pdf-processing";
import { usePreferences } from "@/hooks/use-preferences";
import { downloadBlob, downloadMany } from "@/lib/file/download";
import { localizeOptions } from "@/i18n";
import { translateMessage } from "@/i18n/message";
import { formatBytes } from "@/lib/file/formatter";
import { createZip, zipFileName } from "@/lib/file/zip";
import type { PdfSettings } from "@/types/pdf";

export function PdfCompressWorkbench() {
  const { items, rejected, addFiles, removeFile, clear, dismissRejected } =
    useWorkspaceFiles("pdf-compress");
  const { preferences } = usePreferences();
  const { t } = useLanguage();
  const tool = t.pdfTool;
  const { job, start, cancel } = usePdfProcessing();
  const [zipState, setZipState] = useState<"idle" | "working" | "failed">("idle");
  const [downloadingAll, setDownloadingAll] = useState(false);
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
  // Remembers whether the visual-compression confirmation is for all files.
  const [confirmAll, setConfirmAll] = useState(false);
  const [previewId, setPreviewId] = useState<string | null>(null);
  const previewItem = items.find((item) => item.id === previewId) ?? null;

  // Files that failed to open (password, damaged) are never processed.
  // A file is readable once it has a page count. A file that failed while
  // compressing keeps its page count, so it can be tried again.
  const readyItems = items.filter((item) => item.pageCount !== null);
  const stillReading = items.some((item) => item.error === null && item.pageCount === null);

  const completed = items.filter((item) => item.output !== null);
  // Files that are not done yet: new ones, failed ones and cancelled ones.
  const pending = readyItems.filter((item) => item.output === null);
  const { markUnsaved } = useLeaveWarning(running, completed.length > 0);
  const totalOriginal = completed.reduce((sum, item) => sum + item.originalSize, 0);
  const totalOutput = completed.reduce(
    (sum, item) => sum + (isNotSmaller(item) ? item.originalSize : (item.outputSize ?? 0)),
    0,
  );

  function changeSettings(patch: Partial<PdfSettings>) {
    setChanges((previous) => ({ ...previous, ...patch }));
    setConfirmingVisual(false);
  }

  async function runCompression(list: typeof items) {
    await start(list, settings);
    markUnsaved();
  }

  // all = true compresses every readable file again, not only the unfinished ones.
  function handleCompressClick(all: boolean) {
    setConfirmAll(all);
    // Visual compression changes the document, so ask first.
    if (isVisual) setConfirmingVisual(true);
    else void runCompression(all ? readyItems : pending);
  }

  // Files that came out larger are downloaded as the original instead.
  const downloads = completed.map((item) =>
    isNotSmaller(item)
      ? { blob: item.file as Blob, fileName: item.name }
      : { blob: item.output!.blob, fileName: item.output!.fileName },
  );
  const zipTotalBytes = downloads.reduce((sum, file) => sum + file.blob.size, 0);
  const zipTooBig = zipTotalBytes > MAX_ZIP_TOTAL_BYTES;

  async function handleDownloadAll() {
    // The downloads are spread out over time, so block a second click meanwhile.
    setDownloadingAll(true);
    try {
      await downloadMany(downloads);
    } finally {
      setDownloadingAll(false);
    }
  }

  async function handleDownloadZip() {
    setZipState("working");
    try {
      downloadBlob(await createZip(downloads), zipFileName());
      setZipState("idle");
    } catch {
      setZipState("failed");
    }
  }

  const overall = job.total > 0 ? (job.finished + job.fraction) / job.total : 0;

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
      <div className="space-y-4">
        <Dropzone
          title={tool.dropTitle}
          hint={t.upload.browseHint}
          formats={tool.dropFormats(`${FILE_RULES.pdf.maxBytes / (1024 * 1024)} MB`)}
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
        <h2 className="mb-4 text-sm font-semibold">{tool.settingsTitle}</h2>

        <fieldset disabled={running} className="space-y-5">
          <legend className="sr-only">{tool.settingsTitle}</legend>

          <div className="space-y-2">
            <p className="text-sm font-medium">{tool.mode}</p>
            <SegmentedControl
              label={tool.modeAria}
              value={settings.mode}
              options={localizeOptions(PDF_MODE_OPTIONS, t.options.pdfMode)}
              onChange={(mode) => changeSettings({ mode })}
            />
            <p className="text-xs text-muted-foreground">
              {isVisual ? tool.modeVisualHint : tool.modePreserveHint}
            </p>
          </div>

          <div className="space-y-2">
            <p className="text-sm font-medium">{tool.level}</p>
            <SegmentedControl
              label={tool.levelAria}
              value={settings.level}
              options={localizeOptions(PDF_LEVEL_OPTIONS, t.options.pdfLevel)}
              onChange={(level) => changeSettings({ level })}
            />
            <p className="text-xs text-muted-foreground">
              {tool.levelHint}
            </p>
          </div>

          <SelectField
            label={tool.visualDpi}
            value={settings.visualDpi}
            options={localizeOptions(PDF_DPI_OPTIONS, t.options.pdfDpi)}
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
              {tool.metadataLabel}
              <span className="block text-xs text-muted-foreground">
                {tool.metadataHint}
              </span>
            </span>
          </label>
        </fieldset>

        {isVisual ? (
          <p className="mt-5 flex items-start gap-2 rounded-control border border-error/30 bg-error/5 p-3 text-xs text-muted-foreground">
            <AlertTriangle className="mt-0.5 size-4 shrink-0 text-error" aria-hidden="true" />
            <span>{tool.visualWarning}</span>
          </p>
        ) : null}

        <div className="mt-5 space-y-3">
          {running ? (
            <>
              <p className="text-sm" role="status">
                {tool.fileOf(
                  Math.min(job.finished + 1, job.total),
                  job.total,
                  job.label ? translateMessage(job.label, t) : null,
                )}
              </p>
              <Progress value={overall} label={tool.progress} />
              <Button variant="secondary" className="w-full" onClick={cancel}>
                {t.common.cancel}
              </Button>
            </>
          ) : confirmingVisual ? (
            <div className="space-y-3 rounded-control border p-3" role="alertdialog" aria-label={tool.confirmAria}>
              <p className="text-sm font-medium">{tool.confirmTitle}</p>
              <p className="text-xs text-muted-foreground">
                {tool.confirmBody}
              </p>
              <div className="flex gap-2">
                <Button
                  className="flex-1"
                  onClick={() => {
                    setConfirmingVisual(false);
                    void runCompression(confirmAll ? readyItems : pending);
                  }}
                >
                  {tool.continue}
                </Button>
                <Button variant="secondary" onClick={() => setConfirmingVisual(false)}>
                  {t.common.cancel}
                </Button>
              </div>
            </div>
          ) : (
            <>
              <Button
                className="w-full"
                disabled={readyItems.length === 0 || stillReading}
                onClick={() => handleCompressClick(pending.length === 0)}
              >
                {stillReading
                  ? tool.reading
                  : readyItems.length === 0
                    ? tool.compressIdle
                    : pending.length > 0
                      ? tool.compressCount(pending.length)
                      : t.results.recompressAll(readyItems.length)}
              </Button>
              {!stillReading && pending.length > 0 && completed.length > 0 ? (
                <Button
                  variant="secondary"
                  className="w-full"
                  onClick={() => handleCompressClick(true)}
                >
                  {t.results.recompressAll(readyItems.length)}
                </Button>
              ) : null}
            </>
          )}

          {!running && completed.length > 0 ? (
            <>
              <p className="text-sm text-muted-foreground" role="status">
                {t.results.summary(
                  formatBytes(totalOriginal),
                  formatBytes(totalOutput),
                  completed.length,
                )}
              </p>
              <Button
                variant="secondary"
                className="w-full"
                disabled={zipState === "working" || downloadingAll}
                onClick={() => void handleDownloadAll()}
              >
                {downloadingAll ? t.results.downloading : t.results.downloadAll(completed.length)}
              </Button>
              {completed.length >= 2 ? (
                <>
                  <Button
                    variant="secondary"
                    className="w-full"
                    disabled={zipTooBig || zipState === "working" || downloadingAll}
                    onClick={() => void handleDownloadZip()}
                  >
                    {zipState === "working" ? t.results.zipping : t.results.downloadZip}
                  </Button>
                  {zipTooBig ? (
                    <p className="text-xs text-muted-foreground">
                      {t.results.zipTooBig(formatBytes(MAX_ZIP_TOTAL_BYTES))}
                    </p>
                  ) : null}
                  {zipState === "failed" ? (
                    <p className="text-xs text-error" role="alert">
                      {t.results.zipFailed}
                    </p>
                  ) : null}
                </>
              ) : null}
              <p className="text-xs text-muted-foreground">
                {t.results.downloadNote}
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
  const { t } = useLanguage();
  return (
    <Button
      variant="ghost"
      size="sm"
      aria-label={t.pdfTool.previewAria(item.name)}
      onClick={() => onPreview(item.id)}
    >
      {t.pdfTool.preview}
    </Button>
  );
}
