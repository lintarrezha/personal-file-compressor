import type { Metadata } from "next";
import { PageHeader } from "@/components/common/page-header";
import { HistoryView } from "@/components/history/history-view";

export const metadata: Metadata = { title: "History" };

export default function HistoryPage() {
  return (
    <>
      <PageHeader
        title="History"
        description="Files you processed on this device."
      />
      <HistoryView />
    </>
  );
}
