"use client";

import Link from "next/link";
import { useState } from "react";
import { buttonStyles } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Dropzone } from "@/components/upload/dropzone";
import { RejectedNotice } from "@/components/upload/rejected-notice";
import { ACCEPT_ALL } from "@/config/files";
import { routeFiles, type RouteFilesResult } from "@/lib/file/file-store";

// The drop area on the Overview page. It sorts files by type and tells the
// user where they ended up. It never navigates by itself.
export function QuickDrop() {
  const [result, setResult] = useState<RouteFilesResult | null>(null);

  async function handleFiles(files: File[]) {
    setResult(await routeFiles(files));
  }

  return (
    <section aria-label="Add files" className="space-y-4">
      <Dropzone
        title="Drop your files here"
        hint="or browse your device"
        formats="Images (JPG, PNG, WEBP, AVIF) and PDF files"
        accept={ACCEPT_ALL}
        onFiles={(files) => void handleFiles(files)}
      />

      {result && (result.imageCount > 0 || result.pdfCount > 0) ? (
        <Card className="flex flex-wrap items-center gap-3 p-4" role="status">
          <p className="mr-auto text-sm">
            {[
              result.imageCount > 0 ? `${result.imageCount} image(s)` : null,
              result.pdfCount > 0 ? `${result.pdfCount} PDF(s)` : null,
            ]
              .filter(Boolean)
              .join(" and ")}{" "}
            added.
          </p>
          {result.imageCount > 0 ? (
            <Link href="/image" className={buttonStyles("secondary", "sm")}>
              Open Image Compressor
            </Link>
          ) : null}
          {result.pdfCount > 0 ? (
            <Link href="/pdf/compress" className={buttonStyles("secondary", "sm")}>
              Open PDF Compressor
            </Link>
          ) : null}
        </Card>
      ) : null}

      {result ? (
        <RejectedNotice
          rejected={result.rejected}
          onDismiss={() => setResult({ ...result, rejected: [] })}
        />
      ) : null}
    </section>
  );
}
