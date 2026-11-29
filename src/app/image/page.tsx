import type { Metadata } from "next";
import { PageHeader } from "@/components/common/page-header";
import { ImageWorkbench } from "@/components/image/image-workbench";

export const metadata: Metadata = { title: "Image Compressor" };

export default function ImagePage() {
  return (
    <>
      <PageHeader
        title="Image Compressor"
        description="Reduce image file sizes without leaving your browser."
      />
      <ImageWorkbench />
    </>
  );
}
