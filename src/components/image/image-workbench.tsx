"use client";

import { ComingSoonNotice } from "@/components/common/coming-soon-notice";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { SelectField } from "@/components/ui/select-field";
import { SliderField } from "@/components/ui/slider-field";
import { Dropzone } from "@/components/upload/dropzone";
import { FileList } from "@/components/upload/file-list";
import { RejectedNotice } from "@/components/upload/rejected-notice";
import {
  IMAGE_FORMAT_OPTIONS,
  IMAGE_PRESET_OPTIONS,
  IMAGE_RESIZE_OPTIONS,
} from "@/config/preferences";
import { FILE_RULES, getAcceptString } from "@/config/files";
import { usePreferences } from "@/hooks/use-preferences";
import { useWorkspaceFiles } from "@/hooks/use-file-upload";

export function ImageWorkbench() {
  const { items, rejected, addFiles, removeFile, clear, dismissRejected } =
    useWorkspaceFiles("image");
  const { preferences } = usePreferences();
  const { image } = preferences;

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
      <div className="space-y-4">
        <Dropzone
          title="Drop your images here"
          hint="or browse your device"
          formats="JPG, JPEG, PNG, WEBP and AVIF, up to 50 MB each"
          accept={getAcceptString("image")}
          onFiles={(files) => void addFiles(files)}
        />
        <RejectedNotice rejected={rejected} onDismiss={dismissRejected} />
        <FileList items={items} onRemove={removeFile} onClear={clear} />
        {items.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            Supported formats: {FILE_RULES.image.extensions.join(", ").toUpperCase()}.
            AVIF depends on your browser.
          </p>
        ) : null}
      </div>

      <Card className="h-fit p-5">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-sm font-semibold">Compression settings</h2>
          <Badge>Coming in Phase 2</Badge>
        </div>

        {/* A disabled fieldset turns off every control inside it. */}
        <fieldset disabled className="space-y-5">
          <legend className="sr-only">Compression settings (not available yet)</legend>
          <SegmentedControl
            label="Preset"
            value="balanced"
            options={IMAGE_PRESET_OPTIONS}
            disabled
          />
          <SliderField label="Quality" value={image.quality} disabled />
          <SelectField
            label="Resize"
            value={image.resize}
            options={IMAGE_RESIZE_OPTIONS}
            disabled
          />
          <SelectField
            label="Output format"
            value={image.outputFormat}
            options={IMAGE_FORMAT_OPTIONS}
            disabled
          />
          <div className="space-y-1.5">
            <label htmlFor="target-size" className="text-sm font-medium">
              Target size (optional)
            </label>
            <input
              id="target-size"
              type="text"
              placeholder="For example 300 KB"
              disabled
              className="h-10 w-full rounded-control border bg-background px-3 text-sm disabled:cursor-not-allowed disabled:opacity-50"
            />
          </div>
        </fieldset>

        <div className="mt-5 space-y-3">
          <ComingSoonNotice>
            Compression is not available yet. Your files are only read to show
            their size and dimensions. Default values come from Settings.
          </ComingSoonNotice>
          <Button disabled className="w-full">
            Compress images
          </Button>
        </div>
      </Card>
    </div>
  );
}
