import { Lock } from "lucide-react";
import { Card } from "@/components/ui/card";

// Image and PDF compression were checked in a real browser: no request leaves
// the device while files are selected, previewed or compressed. The PDF Merger
// gets the same audit when it is built.
export function PrivacyStatus() {
  return (
    <Card className="flex items-start gap-3 p-5">
      <span className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-control bg-success/10 text-success">
        <Lock className="size-4" aria-hidden="true" />
      </span>
      <div>
        <h2 className="text-sm font-semibold">Local only</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Images and PDFs are processed in your browser and are never
          uploaded. Privy has no server that receives your files.
        </p>
      </div>
    </Card>
  );
}
