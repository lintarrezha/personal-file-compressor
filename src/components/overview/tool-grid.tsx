"use client";

import { Combine, FileDown, IdCard, ImageDown } from "lucide-react";
import { ToolCard } from "@/components/overview/tool-card";
import { useLanguage } from "@/hooks/use-language";

// Kartu alat di halaman Ringkasan. Dipisah menjadi komponen klien karena
// teksnya mengikuti bahasa yang dipilih (halaman Ringkasan sendiri tetap server).
export function ToolGrid() {
  const { t } = useLanguage();
  const o = t.overview;

  return (
    <section aria-label={o.toolsLabel} className="grid gap-4 md:grid-cols-2">
      <ToolCard
        href="/image"
        icon={ImageDown}
        title={t.pages.image.title}
        description={o.imageDescription}
        formats={o.imageFormats}
        status={o.ready}
      />
      <ToolCard
        href="/pdf/compress"
        icon={FileDown}
        title={t.pages.pdfCompress.title}
        description={o.pdfCompressDescription}
        formats={o.pdfCompressFormats}
        status={o.ready}
      />
      <ToolCard
        href="/pdf/merge"
        icon={Combine}
        title={t.pages.pdfMerge.title}
        description={o.pdfMergeDescription}
        formats={o.pdfMergeFormats}
        status={o.ready}
      />
      <ToolCard
        href="/id-photo"
        icon={IdCard}
        title={t.pages.idPhoto.title}
        description={o.idPhotoDescription}
        formats={o.idPhotoFormats}
        status={o.ready}
      />
    </section>
  );
}
