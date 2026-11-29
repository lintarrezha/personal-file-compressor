import { Lock } from "lucide-react";
import { Card } from "@/components/ui/card";

// Honest wording for Phase 1: files are only READ locally to show details.
// The full "processed locally" sentence will be used after the network
// audit in the security phase confirms it for the real processing engines.
export function PrivacyStatus() {
  return (
    <Card className="flex items-start gap-3 p-5">
      <span className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-control bg-success/10 text-success">
        <Lock className="size-4" aria-hidden="true" />
      </span>
      <div>
        <h2 className="text-sm font-semibold">Local only</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Files you select are read only in your browser. Privy has no server
          that receives them, and nothing is uploaded.
        </p>
      </div>
    </Card>
  );
}
