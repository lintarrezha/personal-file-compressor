"use client";

import { useState } from "react";
import { CheckCircle2, Download, Eye } from "lucide-react";
import { PdfPreview } from "@/components/pdf/pdf-preview";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Dropzone } from "@/components/upload/dropzone";
import { FileList } from "@/components/upload/file-list";
import { RejectedNotice } from "@/components/upload/rejected-notice";
import { FILE_RULES, getAcceptString } from "@/config/files";
import {
  DEFAULT_MERGE_NAME,
  MAX_MERGE_TOTAL_BYTES,
  MIN_MERGE_FILES,
} from "@/config/merge";
import { useLanguage } from "@/hooks/use-language";
import { useLeaveWarning } from "@/hooks/use-leave-warning";
import { usePdfMerge } from "@/hooks/use-pdf-merge";
import { useWorkspaceFiles } from "@/hooks/use-file-upload";
import { translateMessage } from "@/i18n/message";
import { downloadBlob } from "@/lib/file/download";
import { toPdfFileName } from "@/lib/file/file-name";
import { formatBytes } from "@/lib/file/formatter";

export function PdfMergeWorkbench() {
  const {
    items,
    rejected,
    addFiles,
    removeFile,
    clear,
    moveFile,
    reorder,
    dismissRejected,
  } = useWorkspaceFiles("pdf-merge");
  const { t } = useLanguage();
  const tool = t.mergeTool;
  const { job, start, cancel, clearResult } = usePdfMerge();
  const running = job.running;
  const { markUnsaved } = useLeaveWarning(running, job.result !== null);

  const [nameInput, setNameInput] = useState(DEFAULT_MERGE_NAME);
  const [previewing, setPreviewing] = useState(false);

  // Files that failed to open (password, damaged) are left out of the merge.
  const readyItems = items.filter((item) => item.error === null && item.pageCount !== null);
  const skippedCount = items.length - readyItems.length;
  const stillReading = items.some((item) => item.error === null && item.pageCount === null);

  const totalPages = readyItems.reduce((sum, item) => sum + (item.pageCount ?? 0), 0);
  const totalBytes = readyItems.reduce((sum, item) => sum + item.originalSize, 0);
  const tooBig = totalBytes > MAX_MERGE_TOTAL_BYTES;

  const outputName = toPdfFileName(nameInput, DEFAULT_MERGE_NAME);
  const canMerge = readyItems.length >= MIN_MERGE_FILES && !stillReading && !tooBig;
  const overall = job.total > 0 ? job.finished / job.total : 0;

  // Any change to the list makes an earlier result out of date, so it is
  // forgotten (this also frees its memory).
  const afterChange = <Args extends unknown[]>(action: (...args: Args) => void) =>
    (...args: Args) => {
      clearResult();
      setPreviewing(false);
      action(...args);
    };

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
      <div className="space-y-4">
        <Dropzone
          title={tool.dropTitle}
          hint={t.upload.browseHint}
          formats={t.pdfTool.dropFormats(`${FILE_RULES.pdf.maxBytes / (1024 * 1024)} MB`)}
          accept={getAcceptString("pdf")}
          disabled={running}
          onFiles={afterChange((files: File[]) => void addFiles(files))}
        />
        <RejectedNotice rejected={rejected} onDismiss={dismissRejected} />

        {previewing && job.result ? (
          <PdfPreview
            title={job.result.fileName}
            original={{ blob: job.result.blob, pageCount: job.result.pageCount }}
            onClose={() => setPreviewing(false)}
          />
        ) : null}

        <FileList
          items={items}
          onRemove={afterChange(removeFile)}
          onClear={afterChange(clear)}
          onMove={afterChange(moveFile)}
          onReorder={afterChange(reorder)}
          disabled={running}
        />
        {items.length > 1 ? (
          <p className="text-sm text-muted-foreground">
            {tool.orderNote}
            {skippedCount > 0 ? ` ${tool.skipped(skippedCount)}` : ""}
          </p>
        ) : null}
      </div>

      <Card className="h-fit p-5">
        <h2 className="mb-4 text-sm font-semibold">{tool.title}</h2>

        <dl className="mb-5 grid grid-cols-3 gap-3 text-sm">
          <div className="rounded-control bg-surface p-3">
            <dt className="text-xs text-muted-foreground">{tool.files}</dt>
            <dd className="mt-0.5 font-medium">{readyItems.length}</dd>
          </div>
          <div className="rounded-control bg-surface p-3">
            <dt className="text-xs text-muted-foreground">{tool.pages}</dt>
            <dd className="mt-0.5 font-medium">{totalPages}</dd>
          </div>
          <div className="rounded-control bg-surface p-3">
            <dt className="text-xs text-muted-foreground">{tool.size}</dt>
            <dd className="mt-0.5 font-medium">{formatBytes(totalBytes)}</dd>
          </div>
        </dl>

        <div className="space-y-1.5">
          <label htmlFor="merged-name" className="text-sm font-medium">
            {tool.outputName}
          </label>
          <div className="flex items-center gap-2">
            <input
              id="merged-name"
              type="text"
              value={nameInput}
              maxLength={120}
              disabled={running}
              onChange={(event) => setNameInput(event.target.value)}
              className="h-10 min-w-0 flex-1 rounded-control border bg-background px-3 text-sm disabled:cursor-not-allowed disabled:opacity-50"
            />
            <span className="text-sm text-muted-foreground">.pdf</span>
          </div>
          <p className="text-xs text-muted-foreground break-words">
            {tool.saveAs(outputName)}
          </p>
        </div>

        <div className="mt-5 space-y-3">
          {tooBig ? (
            <p role="alert" className="text-sm text-error">
              {tool.tooBig(formatBytes(totalBytes), formatBytes(MAX_MERGE_TOTAL_BYTES))}
            </p>
          ) : null}

          {job.error ? (
            <p role="alert" className="text-sm text-error">
              {translateMessage(job.error, t)}
            </p>
          ) : null}

          {running ? (
            <>
              <p className="text-sm break-words" role="status">
                {tool.progress(
                  job.label ? translateMessage(job.label, t) : tool.working,
                  Math.min(job.finished + 1, job.total),
                  job.total,
                )}
              </p>
              <Progress value={overall} label={tool.progressAria} />
              <Button variant="secondary" className="w-full" onClick={cancel}>
                {t.common.cancel}
              </Button>
            </>
          ) : (
            <Button
              className="w-full"
              disabled={!canMerge}
              onClick={() => void start(items, outputName).then(markUnsaved)}
            >
              {stillReading
                ? tool.reading
                : readyItems.length < MIN_MERGE_FILES
                  ? tool.addAtLeast(MIN_MERGE_FILES)
                  : tool.mergeCount(readyItems.length)}
            </Button>
          )}

          {job.result ? (
            <div className="space-y-3 rounded-control border border-success/30 bg-success/5 p-3" role="status">
              <p className="flex items-start gap-2 text-sm font-medium">
                <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-success" aria-hidden="true" />
                <span className="break-words">
                  {tool.result(
                    job.result.fileName,
                    job.result.fileCount,
                    job.result.pageCount,
                    formatBytes(job.result.blob.size),
                  )}
                </span>
              </p>
              <div className="flex gap-2">
                <Button
                  className="flex-1"
                  onClick={() => downloadBlob(job.result!.blob, job.result!.fileName)}
                >
                  <Download className="size-4" aria-hidden="true" />
                  {tool.download}
                </Button>
                <Button
                  variant="secondary"
                  aria-label={tool.previewAria}
                  onClick={() => setPreviewing(true)}
                >
                  <Eye className="size-4" aria-hidden="true" />
                  {tool.preview}
                </Button>
              </div>
            </div>
          ) : null}

          <p className="text-xs text-muted-foreground">
            {tool.note}
          </p>
        </div>
      </Card>
    </div>
  );
}
