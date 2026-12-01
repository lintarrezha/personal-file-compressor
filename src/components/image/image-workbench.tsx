"use client";

import { useState } from "react";
import { BeforeAfter } from "@/components/image/before-after";
import {
  ImageResultActions,
  ImageResultDetails,
  isNotSmaller,
} from "@/components/image/image-result";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { SelectField } from "@/components/ui/select-field";
import { SliderField } from "@/components/ui/slider-field";
import { Dropzone } from "@/components/upload/dropzone";
import { FileList } from "@/components/upload/file-list";
import { RejectedNotice } from "@/components/upload/rejected-notice";
import { FILE_RULES, getAcceptString } from "@/config/files";
import { MIN_TARGET_KB, PRESET_QUALITY } from "@/config/image";
import {
  IMAGE_FORMAT_OPTIONS,
  IMAGE_PRESET_OPTIONS,
  IMAGE_RESIZE_OPTIONS,
} from "@/config/preferences";
import { useImageProcessing } from "@/hooks/use-image-processing";
import { useWorkspaceFiles } from "@/hooks/use-file-upload";
import { usePreferences } from "@/hooks/use-preferences";
import { downloadMany } from "@/lib/file/download";
import { formatBytes } from "@/lib/file/formatter";
import type { ImagePreset, ImageSettings } from "@/types/image";

export function ImageWorkbench() {
  const { items, rejected, addFiles, removeFile, clear, dismissRejected } =
    useWorkspaceFiles("image");
  const { preferences } = usePreferences();
  const { job, start, cancel } = useImageProcessing();
  const running = job.running;

  // Settings start from the saved defaults. Only what the user changes here is
  // kept in `changes`, so a later change in Settings is still picked up.
  const [changes, setChanges] = useState<Partial<ImageSettings>>({});
  const settings: ImageSettings = {
    preset: "balanced",
    quality: preferences.image.quality,
    outputFormat: preferences.image.outputFormat,
    resize: preferences.image.resize,
    targetKb: "",
    shrinkForTarget: true,
    ...changes,
  };
  // The preset label only stays selected while the quality still matches it.
  const activePreset: ImagePreset | "custom" =
    settings.preset !== "custom" && PRESET_QUALITY[settings.preset] === settings.quality
      ? settings.preset
      : "custom";

  const [compareId, setCompareId] = useState<string | null>(null);
  const compareItem = items.find((item) => item.id === compareId) ?? null;

  const isPng = settings.outputFormat === "png";
  const targetNumber = Number(settings.targetKb);
  const targetText = settings.targetKb.trim();
  const targetInvalid =
    targetText !== "" && (!Number.isFinite(targetNumber) || targetNumber < MIN_TARGET_KB);

  const completed = items.filter((item) => item.output !== null);
  const totalOriginal = completed.reduce((sum, item) => sum + item.originalSize, 0);
  const totalOutput = completed.reduce(
    (sum, item) => sum + (isNotSmaller(item) ? item.originalSize : (item.outputSize ?? 0)),
    0,
  );

  function changeSettings(patch: Partial<ImageSettings>) {
    setChanges((previous) => ({ ...previous, ...patch }));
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

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
      <div className="space-y-4">
        <Dropzone
          title="Drop your images here"
          hint="or browse your device"
          formats="JPG, JPEG, PNG, WEBP and AVIF, up to 50 MB each"
          accept={getAcceptString("image")}
          disabled={running}
          onFiles={(files) => void addFiles(files)}
        />
        <RejectedNotice rejected={rejected} onDismiss={dismissRejected} />

        {compareItem ? (
          <BeforeAfter
            key={compareItem.id}
            item={compareItem}
            onClose={() => setCompareId(null)}
          />
        ) : null}

        <FileList
          items={items}
          onRemove={removeFile}
          onClear={clear}
          disabled={running}
          renderDetails={(item) => <ImageResultDetails item={item} />}
          renderActions={(item) => (
            <ImageResultActions item={item} onCompare={setCompareId} />
          )}
        />
        {items.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            Supported formats: {FILE_RULES.image.extensions.join(", ").toUpperCase()}.
            AVIF files can be read and converted, but not saved as AVIF.
          </p>
        ) : null}
      </div>

      <Card className="h-fit p-5">
        <h2 className="mb-4 text-sm font-semibold">Compression settings</h2>

        <fieldset disabled={running} className="space-y-5">
          <legend className="sr-only">Compression settings</legend>

          <div className="space-y-2">
            <p className="text-sm font-medium">Preset</p>
            <SegmentedControl<ImagePreset | "custom">
              label="Preset"
              value={activePreset}
              options={IMAGE_PRESET_OPTIONS}
              onChange={(preset) => {
                if (preset !== "custom") {
                  changeSettings({ preset, quality: PRESET_QUALITY[preset] });
                }
              }}
            />
          </div>

          <div className="space-y-2">
            <SliderField
              label="Quality"
              value={settings.quality}
              disabled={isPng}
              onChange={(quality) => changeSettings({ preset: "custom", quality })}
            />
            <p className="text-xs text-muted-foreground">
              {isPng
                ? "PNG is saved losslessly, so quality does not apply."
                : settings.outputFormat === "original"
                  ? "Applies to JPG and WEBP. PNG files are always saved losslessly."
                  : "Higher quality keeps more detail and makes a larger file."}
            </p>
          </div>

          <SelectField
            label="Resize"
            value={settings.resize}
            options={IMAGE_RESIZE_OPTIONS}
            onChange={(resize) => changeSettings({ resize })}
          />

          <div className="space-y-2">
            <SelectField
              label="Output format"
              value={settings.outputFormat}
              options={IMAGE_FORMAT_OPTIONS}
              onChange={(outputFormat) => changeSettings({ outputFormat })}
            />
            {settings.outputFormat === "jpeg" ? (
              <p className="text-xs text-muted-foreground">
                JPG cannot keep transparency. Images with transparent areas are
                reported, not changed.
              </p>
            ) : null}
          </div>

          <div className="space-y-1.5">
            <label htmlFor="target-size" className="text-sm font-medium">
              Target size in KB (optional)
            </label>
            <input
              id="target-size"
              type="number"
              inputMode="numeric"
              min={MIN_TARGET_KB}
              placeholder="For example 300"
              value={settings.targetKb}
              disabled={isPng}
              aria-invalid={targetInvalid}
              onChange={(event) => changeSettings({ targetKb: event.target.value })}
              className="h-10 w-full rounded-control border bg-background px-3 text-sm disabled:cursor-not-allowed disabled:opacity-50"
            />
            <p className={targetInvalid ? "text-xs text-error" : "text-xs text-muted-foreground"}>
              {targetInvalid
                ? `Enter at least ${MIN_TARGET_KB} KB, or leave it empty.`
                : isPng
                  ? "A target size cannot be used with lossless PNG."
                  : settings.outputFormat === "original"
                    ? "Used for JPG and WEBP only. PNG files are lossless and ignore it."
                    : "Quality is adjusted to get close to this size."}
            </p>
            <label className="flex items-start gap-2 pt-1 text-sm">
              <input
                type="checkbox"
                checked={settings.shrinkForTarget}
                disabled={isPng}
                onChange={(event) =>
                  changeSettings({ shrinkForTarget: event.target.checked })
                }
                className="mt-0.5 size-4 cursor-pointer accent-primary disabled:cursor-not-allowed"
              />
              <span>
                Reduce dimensions if needed
                <span className="block text-xs text-muted-foreground">
                  Quality never goes below 50%. If that is not enough, the image
                  is made smaller (not below 600 px).
                </span>
              </span>
            </label>
          </div>
        </fieldset>

        <div className="mt-5 space-y-3">
          {running ? (
            <>
              <p className="text-sm" role="status">
                Processing {Math.min(job.finished + 1, job.total)} of {job.total}…
              </p>
              <Button variant="secondary" className="w-full" onClick={cancel}>
                Cancel
              </Button>
            </>
          ) : (
            <Button
              className="w-full"
              disabled={items.length === 0 || targetInvalid}
              onClick={() => void start(items, settings)}
            >
              {items.length === 0
                ? "Compress images"
                : `Compress ${items.length} image${items.length === 1 ? "" : "s"}`}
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
