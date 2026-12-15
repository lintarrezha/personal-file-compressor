"use client";

import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
} from "react";
import { Download, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { SliderField } from "@/components/ui/slider-field";
import { Dropzone } from "@/components/upload/dropzone";
import { RejectedNotice } from "@/components/upload/rejected-notice";
import { FILE_RULES, getAcceptString } from "@/config/files";
import {
  DEFAULT_CROP,
  ID_PHOTO_BACKGROUNDS,
  ID_PHOTO_DPI,
  ID_PHOTO_FORMAT_OPTIONS,
  ID_PHOTO_SIZES,
  ID_PHOTO_SIZE_KEYS,
  MAX_ZOOM,
  MIN_ZOOM,
  MOVE_KEY_STEP,
  ZOOM_KEY_STEP,
} from "@/config/id-photo";
import { useWorkspaceFiles } from "@/hooks/use-file-upload";
import { useLanguage } from "@/hooks/use-language";
import { downloadBlob } from "@/lib/file/download";
import { exportIdPhoto, resolveIdPhotoFormat } from "@/lib/id-photo/export";
import {
  drawIdPhoto,
  getAspect,
  getCropRect,
  getOutputPixels,
  normalizeCrop,
} from "@/lib/id-photo/render";
import type { FileItem } from "@/types/file";
import type {
  CropState,
  IdPhotoFormatChoice,
  IdPhotoSizeKey,
} from "@/types/id-photo";

// Halaman Pas Foto. Pas foto hanya satu foto sekali waktu:
// - belum ada foto  -> tampilkan kotak unggah
// - sudah ada foto  -> tampilkan editor potongan
export function IdPhotoWorkbench() {
  const { items, rejected, addFiles, clear, dismissRejected } =
    useWorkspaceFiles("id-photo");
  const { t } = useLanguage();
  const tool = t.idPhotoTool;
  const photo = items[0] ?? null;

  if (!photo) {
    return (
      <div className="space-y-4">
        <Dropzone
          title={tool.dropTitle}
          hint={t.upload.browseHint}
          formats={tool.dropFormats(`${FILE_RULES.image.maxBytes / (1024 * 1024)} MB`)}
          accept={getAcceptString("image")}
          multiple={false}
          onFiles={(files) => void addFiles(files)}
        />
        <RejectedNotice rejected={rejected} onDismiss={dismissRejected} />
      </div>
    );
  }

  // key={photo.id}: setiap foto baru memulai editor dari awal (zoom dan posisi
  // kembali ke bawaan).
  return <PhotoEditor key={photo.id} photo={photo} onRemove={clear} />;
}

interface DragStart {
  pointerX: number;
  pointerY: number;
  crop: CropState;
  sourcePerScreenPixel: number; // berapa piksel foto asli untuk 1 piksel layar
}

interface PhotoEditorProps {
  photo: FileItem;
  onRemove: () => void;
}

function PhotoEditor({ photo, onRemove }: PhotoEditorProps) {
  const { t } = useLanguage();
  const tool = t.idPhotoTool;

  const [sizeKey, setSizeKey] = useState<IdPhotoSizeKey>("3x4");
  const [formatChoice, setFormatChoice] = useState<IdPhotoFormatChoice>("default");
  const [crop, setCrop] = useState<CropState>(DEFAULT_CROP);
  const [bitmap, setBitmap] = useState<ImageBitmap | null>(null);
  const [loadFailed, setLoadFailed] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [exportFailed, setExportFailed] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const dragRef = useRef<DragStart | null>(null);

  // 1. Membaca foto di browser. createImageBitmap juga memutar foto sesuai
  //    info EXIF (misalnya foto dari HP), sama seperti di Kompresor Gambar.
  useEffect(() => {
    let cancelled = false;
    let decoded: ImageBitmap | null = null;

    createImageBitmap(photo.file)
      .then((result) => {
        if (cancelled) {
          result.close();
          return;
        }
        decoded = result;
        setBitmap(result);
      })
      .catch(() => {
        if (!cancelled) setLoadFailed(true);
      });

    // Membersihkan memori saat foto diganti atau halaman ditutup.
    return () => {
      cancelled = true;
      decoded?.close();
    };
  }, [photo.file]);

  // Format yang benar-benar dipakai (pilihan "default" mengikuti foto asli).
  const { format, usedFallback } = resolveIdPhotoFormat(formatChoice, photo.type);
  const originalLabel = (
    photo.type ? photo.type.replace("image/", "") : (photo.name.split(".").pop() ?? "")
  ).toUpperCase();

  const aspect = getAspect(sizeKey);
  const output = getOutputPixels(sizeKey);
  const size = ID_PHOTO_SIZES[sizeKey];

  // 2. Posisi yang sudah dirapikan (tidak keluar dari foto). Dihitung ulang
  //    setiap kali ukuran atau foto berubah, jadi tidak perlu effect.
  const safeCrop = useMemo(
    () => (bitmap ? normalizeCrop(bitmap.width, bitmap.height, aspect, crop) : crop),
    [bitmap, aspect, crop],
  );

  // 3. Menggambar pratinjau setiap kali ada yang berubah.
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!bitmap || !canvas) return;
    const context = canvas.getContext("2d");
    if (!context) return;
    const rect = getCropRect(bitmap.width, bitmap.height, aspect, safeCrop);
    drawIdPhoto(context, bitmap, rect, output.width, output.height, null);
  }, [bitmap, aspect, safeCrop, output.width, output.height]);

  function updateCrop(next: CropState) {
    if (!bitmap) return;
    setCrop(normalizeCrop(bitmap.width, bitmap.height, aspect, next));
  }

  // ---------- Menggeser foto dengan mouse atau sentuhan ----------
  function handlePointerDown(event: PointerEvent<HTMLCanvasElement>) {
    if (!bitmap) return;
    const box = event.currentTarget.getBoundingClientRect();
    const rect = getCropRect(bitmap.width, bitmap.height, aspect, safeCrop);
    event.currentTarget.setPointerCapture(event.pointerId);
    dragRef.current = {
      pointerX: event.clientX,
      pointerY: event.clientY,
      crop: safeCrop,
      sourcePerScreenPixel: rect.sw / box.width,
    };
  }

  function handlePointerMove(event: PointerEvent<HTMLCanvasElement>) {
    const start = dragRef.current;
    if (!start || !bitmap) return;
    // Foto ikut jari: digeser ke kanan berarti titik tengah potongan ke kiri.
    const moveX = (event.clientX - start.pointerX) * start.sourcePerScreenPixel;
    const moveY = (event.clientY - start.pointerY) * start.sourcePerScreenPixel;
    updateCrop({
      zoom: start.crop.zoom,
      centerX: start.crop.centerX - moveX / bitmap.width,
      centerY: start.crop.centerY - moveY / bitmap.height,
    });
  }

  function stopDragging() {
    dragRef.current = null;
  }

  // ---------- Keyboard: panah untuk geser, + dan - untuk zoom ----------
  function handleKeyDown(event: KeyboardEvent<HTMLCanvasElement>) {
    if (!bitmap) return;
    const rect = getCropRect(bitmap.width, bitmap.height, aspect, safeCrop);
    const stepX = (rect.sw * MOVE_KEY_STEP) / bitmap.width;
    const stepY = (rect.sh * MOVE_KEY_STEP) / bitmap.height;

    const moves: Record<string, CropState> = {
      ArrowLeft: { ...safeCrop, centerX: safeCrop.centerX - stepX },
      ArrowRight: { ...safeCrop, centerX: safeCrop.centerX + stepX },
      ArrowUp: { ...safeCrop, centerY: safeCrop.centerY - stepY },
      ArrowDown: { ...safeCrop, centerY: safeCrop.centerY + stepY },
      "+": { ...safeCrop, zoom: safeCrop.zoom + ZOOM_KEY_STEP },
      "=": { ...safeCrop, zoom: safeCrop.zoom + ZOOM_KEY_STEP },
      "-": { ...safeCrop, zoom: safeCrop.zoom - ZOOM_KEY_STEP },
    };
    const next = moves[event.key];
    if (!next) return;
    event.preventDefault();
    updateCrop(next);
  }

  async function handleDownload() {
    if (!bitmap) return;
    setExporting(true);
    setExportFailed(false);
    try {
      const result = await exportIdPhoto({
        image: bitmap,
        originalName: photo.name,
        sizeKey,
        crop: safeCrop,
        format,
      });
      downloadBlob(result.blob, result.fileName);
    } catch {
      setExportFailed(true);
    } finally {
      setExporting(false);
    }
  }

  const formatOptions = [
    { value: "default" as const, label: tool.formatDefault },
    ...ID_PHOTO_FORMAT_OPTIONS,
  ];

  const sizeOptions = ID_PHOTO_SIZE_KEYS.map((key) => ({
    value: key,
    label: `${ID_PHOTO_SIZES[key].widthCm} × ${ID_PHOTO_SIZES[key].heightCm} cm`,
  }));

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
      {/* ---------- Pratinjau ---------- */}
      <Card className="flex flex-col items-center gap-4 p-5">
        {loadFailed ? (
          <p role="alert" className="py-10 text-center text-sm text-error">
            {tool.loadFailed}
          </p>
        ) : (
          <>
            <canvas
              ref={canvasRef}
              width={output.width}
              height={output.height}
              tabIndex={0}
              role="img"
              aria-label={tool.previewAria}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={stopDragging}
              onPointerCancel={stopDragging}
              onKeyDown={handleKeyDown}
              className="w-full max-w-[320px] cursor-grab touch-none rounded-control border bg-surface active:cursor-grabbing"
            />
            <p className="max-w-xs text-center text-sm text-muted-foreground">
              {tool.dragHint}
            </p>
          </>
        )}
        <p className="max-w-full break-all text-center text-xs text-muted-foreground">
          {bitmap ? tool.photoInfo(photo.name, bitmap.width, bitmap.height) : photo.name}
        </p>
      </Card>

      {/* ---------- Pengaturan ---------- */}
      <Card className="space-y-5 p-5 lg:self-start">
        <h2 className="text-base font-semibold">{tool.settingsTitle}</h2>

        <div className="space-y-2">
          <p className="text-sm font-medium">{tool.size}</p>
          <SegmentedControl
            label={tool.size}
            value={sizeKey}
            options={sizeOptions}
            onChange={setSizeKey}
          />
        </div>

        <div className="space-y-2">
          <SliderField
            label={tool.zoom}
            value={Math.round(safeCrop.zoom * 100)}
            min={MIN_ZOOM * 100}
            max={MAX_ZOOM * 100}
            disabled={!bitmap}
            onChange={(percent) => updateCrop({ ...safeCrop, zoom: percent / 100 })}
          />
          <Button
            variant="ghost"
            size="sm"
            disabled={!bitmap}
            onClick={() => setCrop(DEFAULT_CROP)}
          >
            {tool.resetPosition}
          </Button>
        </div>

        {/* Pilihan warna latar: baru tampilan. Belum bisa dipilih. */}
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <p className="text-sm font-medium">{tool.background}</p>
            <Badge>{tool.backgroundSoon}</Badge>
          </div>
          <div aria-hidden="true" className="flex gap-4 opacity-50">
            {ID_PHOTO_BACKGROUNDS.map((option) => (
              <div key={option.value} className="flex flex-col items-center gap-1">
                <span
                  className="size-8 rounded-full border"
                  style={option.hex ? { backgroundColor: option.hex } : undefined}
                />
                <span className="text-xs">{tool.backgroundOptions[option.value]}</span>
              </div>
            ))}
          </div>
          <p className="text-xs text-muted-foreground">{tool.backgroundNote}</p>
        </div>

        <div className="space-y-2">
          <p className="text-sm font-medium">{tool.format}</p>
          <SegmentedControl
            label={tool.format}
            value={formatChoice}
            options={formatOptions}
            onChange={setFormatChoice}
          />
          {formatChoice === "default" && (
            <p className="text-xs text-muted-foreground">
              {usedFallback
                ? tool.formatDefaultFallback(originalLabel)
                : tool.formatDefaultNote(format.toUpperCase())}
            </p>
          )}
          {formatChoice === "jpg" && (
            <p className="text-xs text-muted-foreground">{tool.jpgTransparency}</p>
          )}
        </div>

        <div className="space-y-1 text-xs text-muted-foreground">
          <p>
            {tool.outputInfo(
              output.width,
              output.height,
              size.widthCm,
              size.heightCm,
              ID_PHOTO_DPI,
            )}
          </p>
          <p>{tool.printNote(size.widthCm, size.heightCm)}</p>
        </div>

        {exportFailed && (
          <p role="alert" className="text-sm text-error">
            {tool.exportFailed}
          </p>
        )}

        <div className="space-y-2">
          <Button
            className="w-full"
            disabled={!bitmap || exporting}
            onClick={() => void handleDownload()}
          >
            <Download className="size-4" aria-hidden="true" />
            {exporting ? tool.exporting : tool.download}
          </Button>
          <Button variant="secondary" className="w-full" onClick={onRemove}>
            <Trash2 className="size-4" aria-hidden="true" />
            {tool.removePhoto}
          </Button>
        </div>
      </Card>
    </div>
  );
}
