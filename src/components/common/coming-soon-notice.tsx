import { Info } from "lucide-react";

// Shown next to controls that exist as UI only. No fake results anywhere.
export function ComingSoonNotice({ children }: { children: string }) {
  return (
    <p className="flex items-start gap-2 rounded-control bg-surface p-3 text-sm text-muted-foreground">
      <Info className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
      <span>{children}</span>
    </p>
  );
}
