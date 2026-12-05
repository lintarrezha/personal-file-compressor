import { PrivacyStatus } from "@/components/common/privacy-status";
import { Greeting } from "@/components/overview/greeting";
import { OverviewStats } from "@/components/overview/overview-stats";
import { QuickDrop } from "@/components/overview/quick-drop";
import { RecentActivity } from "@/components/overview/recent-activity";
import { ToolGrid } from "@/components/overview/tool-grid";

export default function OverviewPage() {
  return (
    <div className="space-y-8">
      <Greeting />
      <ToolGrid />
      <QuickDrop />
      <OverviewStats />

      <div className="grid gap-4 md:grid-cols-2">
        <RecentActivity />
        <PrivacyStatus />
      </div>
    </div>
  );
}
