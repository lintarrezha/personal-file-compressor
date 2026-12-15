import type { Metadata } from "next";
import { PageHeader } from "@/components/common/page-header";
import { IdPhotoWorkbench } from "@/components/id-photo/id-photo-workbench";

export const metadata: Metadata = { title: "ID Photo" };

export default function IdPhotoPage() {
  return (
    <>
      <PageHeader page="idPhoto" />
      <IdPhotoWorkbench />
    </>
  );
}
