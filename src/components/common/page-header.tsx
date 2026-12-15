"use client";

import type { ReactNode } from "react";
import { useLanguage } from "@/hooks/use-language";

// Judul dan deskripsi halaman diambil dari kamus bahasa (t.pages.<page>),
// jadi halaman cukup menyebut nama halamannya.
export type PageKey =
  | "image"
  | "pdfCompress"
  | "pdfMerge"
  | "idPhoto"
  | "guide"
  | "history"
  | "settings";

interface PageHeaderProps {
  page: PageKey;
  actions?: ReactNode;
}

export function PageHeader({ page, actions }: PageHeaderProps) {
  const { t } = useLanguage();
  const { title, description } = t.pages[page];

  return (
    <header className="mb-8 flex flex-wrap items-start justify-between gap-4">
      <div className="min-w-0">
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
          {title}
        </h1>
        <p className="mt-1.5 max-w-xl text-muted-foreground">{description}</p>
      </div>
      {actions}
    </header>
  );
}
