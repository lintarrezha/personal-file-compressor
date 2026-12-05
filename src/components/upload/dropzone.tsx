"use client";

import { useRef, useState, type DragEvent, type KeyboardEvent } from "react";
import { UploadCloud } from "lucide-react";
import { useLanguage } from "@/hooks/use-language";
import { cn } from "@/lib/utils/cn";

interface DropzoneProps {
  title: string;
  hint: string;
  formats: string; // short text, for example "JPG, PNG, WEBP, AVIF"
  accept: string; // value for <input accept>
  multiple?: boolean;
  disabled?: boolean;
  onFiles: (files: File[]) => void;
}

export function Dropzone({
  title,
  hint,
  formats,
  accept,
  multiple = true,
  disabled = false,
  onFiles,
}: DropzoneProps) {
  const { t } = useLanguage();
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  // dragenter/dragleave also fire for child elements, so we count them.
  const dragDepth = useRef(0);

  function openPicker() {
    if (!disabled) inputRef.current?.click();
  }

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      openPicker();
    }
  }

  // A drag that carries files comes from outside the page. Dragging a list
  // row (to reorder it) carries no files and must not light up the drop zone.
  function carriesFiles(event: DragEvent<HTMLDivElement>): boolean {
    return Array.from(event.dataTransfer.types).includes("Files");
  }

  function handleDragEnter(event: DragEvent<HTMLDivElement>) {
    if (!carriesFiles(event)) return;
    event.preventDefault();
    if (disabled) return;
    dragDepth.current += 1;
    setDragging(true);
  }

  function handleDragOver(event: DragEvent<HTMLDivElement>) {
    if (!carriesFiles(event)) return;
    event.preventDefault(); // required, otherwise the browser refuses the drop
    event.dataTransfer.dropEffect = disabled ? "none" : "copy";
  }

  function handleDragLeave(event: DragEvent<HTMLDivElement>) {
    if (!carriesFiles(event)) return;
    event.preventDefault();
    dragDepth.current = Math.max(0, dragDepth.current - 1);
    if (dragDepth.current === 0) setDragging(false);
  }

  function handleDrop(event: DragEvent<HTMLDivElement>) {
    if (!carriesFiles(event)) return;
    event.preventDefault();
    dragDepth.current = 0;
    setDragging(false);
    if (disabled) return;
    const files = Array.from(event.dataTransfer.files);
    if (files.length > 0) onFiles(multiple ? files : files.slice(0, 1));
  }

  return (
    <div
      role="button"
      tabIndex={disabled ? -1 : 0}
      aria-disabled={disabled}
      aria-label={`${title}. ${hint}`}
      onClick={openPicker}
      onKeyDown={handleKeyDown}
      onDragEnter={handleDragEnter}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={cn(
        "flex cursor-pointer flex-col items-center justify-center rounded-card border border-dashed px-6 py-12 text-center transition-colors",
        dragging ? "border-foreground bg-surface" : "bg-background hover:bg-surface",
        disabled && "cursor-not-allowed opacity-50",
      )}
    >
      <span className="mb-4 grid size-11 place-items-center rounded-full bg-surface text-muted-foreground">
        <UploadCloud className="size-5" aria-hidden="true" />
      </span>
      <p className="text-base font-medium">{dragging ? t.upload.release : title}</p>
      <p className="mt-1 text-sm text-muted-foreground">{hint}</p>
      <p className="mt-4 text-xs text-muted-foreground">{formats}</p>

      <input
        ref={inputRef}
        type="file"
        accept={accept}
        multiple={multiple}
        tabIndex={-1}
        className="sr-only"
        aria-hidden="true"
        onClick={(event) => event.stopPropagation()}
        onChange={(event) => {
          const files = Array.from(event.target.files ?? []);
          if (files.length > 0) onFiles(files);
          event.target.value = ""; // lets the user pick the same file again
        }}
      />
    </div>
  );
}
