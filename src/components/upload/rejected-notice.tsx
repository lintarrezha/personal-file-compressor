"use client";

import { AlertCircle, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/hooks/use-language";
import { describeRejection } from "@/i18n/rejection";
import type { RejectedFile } from "@/types/file";

interface RejectedNoticeProps {
  rejected: RejectedFile[];
  onDismiss: () => void;
}

// Lists files that were not added, and why. Never fails silently.
export function RejectedNotice({ rejected, onDismiss }: RejectedNoticeProps) {
  const { t, language } = useLanguage();
  if (rejected.length === 0) return null;
  return (
    <div
      role="alert"
      className="rounded-card border border-error/30 bg-error/5 p-4"
    >
      <div className="flex items-start gap-3">
        <AlertCircle className="mt-0.5 size-4 shrink-0 text-error" aria-hidden="true" />
        <div className="min-w-0 flex-1">
          <p className="text-sm font-medium text-error">
            {t.upload.rejectedTitle(rejected.length)}
          </p>
          <ul className="mt-2 space-y-1 text-sm text-muted-foreground">
            {rejected.map((file, index) => (
              <li key={`${file.name}-${index}`} className="break-words">
                <span className="font-medium text-foreground">{file.name}</span>
                {": "}
                {describeRejection(file, t, language)}
              </li>
            ))}
          </ul>
        </div>
        <Button variant="ghost" size="icon" aria-label={t.upload.dismiss} onClick={onDismiss}>
          <X className="size-4" aria-hidden="true" />
        </Button>
      </div>
    </div>
  );
}
