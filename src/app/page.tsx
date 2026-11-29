import { FileDown, ImageDown, Combine } from "lucide-react";
import { PrivacyStatus } from "@/components/common/privacy-status";
import { Greeting } from "@/components/overview/greeting";
import { QuickDrop } from "@/components/overview/quick-drop";
import { RecentActivity } from "@/components/overview/recent-activity";
import { ToolCard } from "@/components/overview/tool-card";

export default function OverviewPage() {
  return (
    <div className="space-y-8">
      <Greeting />

      <section aria-label="Tools" className="grid gap-4 md:grid-cols-3">
        <ToolCard
          href="/image"
          icon={ImageDown}
          title="Image Compressor"
          description="Make photos and scans smaller."
          formats="JPG, JPEG, PNG, WEBP, AVIF"
          status="Coming in Phase 2"
        />
        <ToolCard
          href="/pdf/compress"
          icon={FileDown}
          title="PDF Compressor"
          description="Reduce the size of PDF documents."
          formats="PDF optimization and preview"
          status="Coming in Phase 3"
        />
        <ToolCard
          href="/pdf/merge"
          icon={Combine}
          title="PDF Merger"
          description="Combine several PDFs into one."
          formats="Reorder, name and download"
          status="Coming in Phase 4"
        />
      </section>

      <QuickDrop />

      <div className="grid gap-4 md:grid-cols-2">
        <RecentActivity />
        <PrivacyStatus />
      </div>
    </div>
  );
}
