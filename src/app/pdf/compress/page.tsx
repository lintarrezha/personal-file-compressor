import type { Metadata } from "next";
import { PageHeader } from "@/components/common/page-header";
import { PdfCompressWorkbench } from "@/components/pdf/pdf-compress-workbench";

export const metadata: Metadata = { title: "PDF Compressor" };

export default function PdfCompressPage() {
  return (
    <>
      <PageHeader
        title="PDF Compressor"
        description="Reduce the size of PDF documents on your device."
      />
      <PdfCompressWorkbench />
    </>
  );
}
