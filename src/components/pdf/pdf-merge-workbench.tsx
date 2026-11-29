"use client";

import { ComingSoonNotice } from "@/components/common/coming-soon-notice";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Dropzone } from "@/components/upload/dropzone";
import { FileList } from "@/components/upload/file-list";
import { RejectedNotice } from "@/components/upload/rejected-notice";
import { getAcceptString } from "@/config/files";
import { useWorkspaceFiles } from "@/hooks/use-file-upload";
import { formatBytes } from "@/lib/file/formatter";

export function PdfMergeWorkbench() {
  const { items, rejected, addFiles, removeFile, clear, moveFile, dismissRejected } =
    useWorkspaceFiles("pdf-merge");
  const totalBytes = items.reduce((sum, item) => sum + item.originalSize, 0);

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
      <div className="space-y-4">
        <Dropzone
          title="Drop the PDFs you want to combine"
          hint="or browse your device"
          formats="PDF, up to 100 MB each"
          accept={getAcceptString("pdf")}
          onFiles={(files) => void addFiles(files)}
        />
        <RejectedNotice rejected={rejected} onDismiss={dismissRejected} />
        <FileList
          items={items}
          onRemove={removeFile}
          onClear={clear}
          onMove={moveFile}
        />
        {items.length > 1 ? (
          <p className="text-sm text-muted-foreground">
            Pages are combined in the order shown above. Use the arrows to
            change the order.
          </p>
        ) : null}
      </div>

      <Card className="h-fit p-5">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-sm font-semibold">Merge</h2>
          <Badge>Coming in Phase 4</Badge>
        </div>

        <dl className="mb-5 grid grid-cols-2 gap-3 text-sm">
          <div className="rounded-control bg-surface p-3">
            <dt className="text-xs text-muted-foreground">Files</dt>
            <dd className="mt-0.5 font-medium">{items.length}</dd>
          </div>
          <div className="rounded-control bg-surface p-3">
            <dt className="text-xs text-muted-foreground">Total size</dt>
            <dd className="mt-0.5 font-medium">{formatBytes(totalBytes)}</dd>
          </div>
        </dl>

        <div className="space-y-1.5">
          <label htmlFor="merged-name" className="text-sm font-medium">
            Output file name
          </label>
          <input
            id="merged-name"
            type="text"
            defaultValue="merged.pdf"
            disabled
            className="h-10 w-full rounded-control border bg-background px-3 text-sm disabled:cursor-not-allowed disabled:opacity-50"
          />
        </div>

        <div className="mt-5 space-y-3">
          <ComingSoonNotice>
            Merging is not available yet. You can already add files, reorder
            them and remove them. Page counts are shown once merging is built.
          </ComingSoonNotice>
          <Button disabled className="w-full">
            Merge PDFs
          </Button>
        </div>
      </Card>
    </div>
  );
}
