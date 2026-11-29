"use client";

import { ComingSoonNotice } from "@/components/common/coming-soon-notice";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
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
import { usePreferences } from "@/hooks/use-preferences";

export function PdfCompressWorkbench() {
  const { items, rejected, addFiles, removeFile, clear, dismissRejected } =
    useWorkspaceFiles("pdf-compress");
  const { preferences } = usePreferences();
  const { pdf } = preferences;

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
      <div className="space-y-4">
        <Dropzone
          title="Drop your PDF files here"
          hint="or browse your device"
          formats="PDF, up to 100 MB each"
          accept={getAcceptString("pdf")}
          onFiles={(files) => void addFiles(files)}
        />
        <RejectedNotice rejected={rejected} onDismiss={dismissRejected} />
        <FileList items={items} onRemove={removeFile} onClear={clear} />
      </div>

      <Card className="h-fit p-5">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-sm font-semibold">Compression settings</h2>
          <Badge>Coming in Phase 3</Badge>
        </div>

        <fieldset disabled className="space-y-5">
          <legend className="sr-only">Compression settings (not available yet)</legend>
          <div className="space-y-2">
            <p className="text-sm font-medium">Mode</p>
            <SegmentedControl
              label="Compression mode"
              value={pdf.mode}
              options={PDF_MODE_OPTIONS}
              disabled
            />
            <p className="text-xs text-muted-foreground">
              Preserve content keeps selectable text, links and page size.
            </p>
          </div>
          <div className="space-y-2">
            <p className="text-sm font-medium">Level</p>
            <SegmentedControl
              label="Compression level"
              value={pdf.level}
              options={PDF_LEVEL_OPTIONS}
              disabled
            />
          </div>
          <SelectField
            label="Resolution for Visual compression"
            value={pdf.visualDpi}
            options={PDF_DPI_OPTIONS}
            disabled
          />
        </fieldset>

        <div className="mt-5 space-y-3">
          <p className="rounded-control border border-error/30 bg-error/5 p-3 text-xs text-muted-foreground">
            {VISUAL_COMPRESSION_WARNING}
          </p>
          <ComingSoonNotice>
            PDF compression is not available yet. Files are only listed with
            their name and size. Page count and preview arrive in Phase 3.
          </ComingSoonNotice>
          <Button disabled className="w-full">
            Compress PDFs
          </Button>
        </div>
      </Card>
    </div>
  );
}
