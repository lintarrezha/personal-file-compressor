import type { Metadata } from "next";
import { PageHeader } from "@/components/common/page-header";
import { GuideView } from "@/components/guide/guide-view";

export const metadata: Metadata = { title: "Guide" };

export default function GuidePage() {
  return (
    <>
      <PageHeader page="guide" />
      <GuideView />
    </>
  );
}
