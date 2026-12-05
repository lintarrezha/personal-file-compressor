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
import { FILE_RULES, MAX_ZIP_TOTAL_BYTES, getAcceptString } from "@/config/files";
import {
  MIN_TARGET_EDGE,
  MIN_TARGET_KB,
  MIN_TARGET_QUALITY,
  PRESET_QUALITY,
} from "@/config/image";
import {
  IMAGE_FORMAT_OPTIONS,
  IMAGE_PRESET_OPTIONS,
  IMAGE_RESIZE_OPTIONS,
} from "@/config/preferences";
import { useImageProcessing } from "@/hooks/use-image-processing";
import { useWorkspaceFiles } from "@/hooks/use-file-upload";
import { useLanguage } from "@/hooks/use-language";
import { useLeaveWarning } from "@/hooks/use-leave-warning";
import { usePreferences } from "@/hooks/use-preferences";
import { downloadBlob, downloadMany } from "@/lib/file/download";
import { localizeOptions } from "@/i18n";
import { formatBytes } from "@/lib/file/formatter";
import { createZip, zipFileName } from "@/lib/file/zip";
import type { ImagePreset, ImageSettings } from "@/types/image";

export function ImageWorkbench() {
  const { items, rejected, addFiles, removeFile, clear, dismissRejected } =
    useWorkspaceFiles("image");
  const { preferences } = usePreferences();
  const { t } = useLanguage();
  const tool = t.imageTool;
  const { job, start, cancel } = useImageProcessing();
  const [zipState, setZipState] = useState<"idle" | "working" | "failed">("idle");
  const [downloadingAll, setDownloadingAll] = useState(false);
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
  // Files that are not done yet: new ones, failed ones and cancelled ones.
  const pending = items.filter((item) => item.output === null);
  const { markUnsaved } = useLeaveWarning(running, completed.length > 0);
  const totalOriginal = completed.reduce((sum, item) => sum + item.originalSize, 0);
  const totalOutput = completed.reduce(
    (sum, item) => sum + (isNotSmaller(item) ? item.originalSize : (item.outputSize ?? 0)),
    0,
  );

  function changeSettings(patch: Partial<ImageSettings>) {
    setChanges((previous) => ({ ...previous, ...patch }));
  }

  // Files that came out larger are downloaded as the original instead.
  const downloads = completed.map((item) =>
    isNotSmaller(item)
      ? { blob: item.file as Blob, fileName: item.name }
      : { blob: item.output!.blob, fileName: item.output!.fileName },
  );
  const zipTotalBytes = downloads.reduce((sum, file) => sum + file.blob.size, 0);
  const zipTooBig = zipTotalBytes > MAX_ZIP_TOTAL_BYTES;

  async function runCompression(list: typeof items) {
    await start(list, settings);
    markUnsaved();
  }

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

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
      <div className="space-y-4">
        <Dropzone
          title={tool.dropTitle}
          hint={t.upload.browseHint}
          formats={tool.dropFormats(`${FILE_RULES.image.maxBytes / (1024 * 1024)} MB`)}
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
            {tool.supported(FILE_RULES.image.extensions.join(", ").toUpperCase())}
          </p>
        ) : null}
      </div>

      <Card className="h-fit p-5">
        <h2 className="mb-4 text-sm font-semibold">{tool.settingsTitle}</h2>

        <fieldset disabled={running} className="space-y-5">
          <legend className="sr-only">{tool.settingsTitle}</legend>

          <div className="space-y-2">
            <p className="text-sm font-medium">{tool.preset}</p>
            <SegmentedControl<ImagePreset | "custom">
              label={tool.preset}
              value={activePreset}
              options={localizeOptions(IMAGE_PRESET_OPTIONS, t.options.imagePreset)}
              onChange={(preset) => {
                if (preset !== "custom") {
                  changeSettings({ preset, quality: PRESET_QUALITY[preset] });
                }
              }}
            />
          </div>

          <div className="space-y-2">
            <SliderField
              label={tool.quality}
              value={settings.quality}
              disabled={isPng}
              onChange={(quality) => changeSettings({ preset: "custom", quality })}
            />
            <p className="text-xs text-muted-foreground">
              {isPng
                ? tool.qualityPng
                : settings.outputFormat === "original"
                  ? tool.qualityOriginal
                  : tool.qualityDefault}
            </p>
          </div>

          <SelectField
            label={tool.resize}
            value={settings.resize}
            options={localizeOptions(IMAGE_RESIZE_OPTIONS, t.options.imageResize)}
            onChange={(resize) => changeSettings({ resize })}
          />

          <div className="space-y-2">
            <SelectField
              label={tool.outputFormat}
              value={settings.outputFormat}
              options={localizeOptions(IMAGE_FORMAT_OPTIONS, t.options.imageFormat)}
              onChange={(outputFormat) => changeSettings({ outputFormat })}
            />
            {settings.outputFormat === "jpeg" ? (
              <p className="text-xs text-muted-foreground">
                {tool.jpegTransparency}
              </p>
            ) : null}
          </div>

          <div className="space-y-1.5">
            <label htmlFor="target-size" className="text-sm font-medium">
              {tool.targetLabel}
            </label>
            <input
              id="target-size"
              type="number"
              inputMode="numeric"
              min={MIN_TARGET_KB}
              placeholder={tool.targetPlaceholder}
              value={settings.targetKb}
              disabled={isPng}
              aria-invalid={targetInvalid}
              onChange={(event) => changeSettings({ targetKb: event.target.value })}
              className="h-10 w-full rounded-control border bg-background px-3 text-sm disabled:cursor-not-allowed disabled:opacity-50"
            />
            <p className={targetInvalid ? "text-xs text-error" : "text-xs text-muted-foreground"}>
              {targetInvalid
                ? tool.targetInvalid(MIN_TARGET_KB)
                : isPng
                  ? tool.targetPng
                  : settings.outputFormat === "original"
                    ? tool.targetOriginal
                    : tool.targetDefault}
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
                {tool.shrinkLabel}
                <span className="block text-xs text-muted-foreground">
                  {tool.shrinkHint(Math.round(MIN_TARGET_QUALITY * 100), MIN_TARGET_EDGE)}
                </span>
              </span>
            </label>
          </div>
        </fieldset>

        <div className="mt-5 space-y-3">
          {running ? (
            <>
              <p className="text-sm" role="status">
                {tool.processing(Math.min(job.finished + 1, job.total), job.total)}
              </p>
              <Button variant="secondary" className="w-full" onClick={cancel}>
                {t.common.cancel}
              </Button>
            </>
          ) : (
            <>
              <Button
                className="w-full"
                disabled={items.length === 0 || targetInvalid}
                onClick={() => void runCompression(pending.length > 0 ? pending : items)}
              >
                {items.length === 0
                  ? tool.compressIdle
                  : pending.length > 0
                    ? tool.compressCount(pending.length)
                    : t.results.recompressAll(items.length)}
              </Button>
              {pending.length > 0 && completed.length > 0 ? (
                <Button
                  variant="secondary"
                  className="w-full"
                  disabled={targetInvalid}
                  onClick={() => void runCompression(items)}
                >
                  {t.results.recompressAll(items.length)}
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
