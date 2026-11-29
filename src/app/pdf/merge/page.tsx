import type { Metadata } from "next";
import { PageHeader } from "@/components/common/page-header";
import { PdfMergeWorkbench } from "@/components/pdf/pdf-merge-workbench";

export const metadata: Metadata = { title: "PDF Merger" };

export default function PdfMergePage() {
  return (
    <>
      <PageHeader
        title="PDF Merger"
        description="Combine several PDF files into one document."
      />
      <PdfMergeWorkbench />
    </>
  );
}
