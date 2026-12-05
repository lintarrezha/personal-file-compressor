"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/hooks/use-language";

interface ConfirmButtonProps {
  label: string;
  confirmLabel: string;
  onConfirm: () => void;
  disabled?: boolean;
}

// A destructive button that asks "are you sure?" before doing anything.
export function ConfirmButton({
  label,
  confirmLabel,
  onConfirm,
  disabled,
}: ConfirmButtonProps) {
  const [confirming, setConfirming] = useState(false);
  const { t } = useLanguage();

  if (!confirming) {
    return (
      <Button
        variant="secondary"
        disabled={disabled}
        onClick={() => setConfirming(true)}
      >
        {label}
      </Button>
    );
  }

  return (
    <div className="flex gap-2">
      <Button
        variant="danger"
        onClick={() => {
          onConfirm();
          setConfirming(false);
        }}
      >
        {confirmLabel}
      </Button>
      <Button variant="ghost" onClick={() => setConfirming(false)}>
        {t.common.cancel}
      </Button>
    </div>
  );
}
