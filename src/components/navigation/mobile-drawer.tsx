"use client";

import { useEffect, useRef, type RefObject } from "react";
import { X } from "lucide-react";
import { SidebarNav } from "@/components/navigation/sidebar-nav";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/hooks/use-language";

interface MobileDrawerProps {
  open: boolean;
  onClose: () => void;
  // The menu button. Focus goes back to it when the drawer closes.
  returnFocusRef: RefObject<HTMLButtonElement | null>;
}

export function MobileDrawer({ open, onClose, returnFocusRef }: MobileDrawerProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  const { t } = useLanguage();

  useEffect(() => {
    if (!open) return;

    const returnTarget = returnFocusRef.current;
    document.body.style.overflow = "hidden"; // stop the page scrolling behind
    panelRef.current?.querySelector<HTMLElement>("button, a")?.focus();

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        onClose();
        return;
      }
      if (event.key !== "Tab") return;

      // Keep keyboard focus inside the drawer while it is open.
      const focusable = panelRef.current?.querySelectorAll<HTMLElement>(
        "a[href], button:not([disabled])",
      );
      if (!focusable || focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }

    // If the window becomes wide, the permanent sidebar appears: close the drawer.
    const wide = window.matchMedia("(min-width: 1024px)");
    function onWide() {
      if (wide.matches) onClose();
    }

    document.addEventListener("keydown", onKeyDown);
    wide.addEventListener("change", onWide);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      wide.removeEventListener("change", onWide);
      document.body.style.overflow = "";
      returnTarget?.focus();
    };
  }, [open, onClose, returnFocusRef]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-40 lg:hidden">
      <div
        className="absolute inset-0 bg-black/40"
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        id="mobile-drawer"
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label={t.nav.menuTitle}
        className="absolute inset-y-0 left-0 w-72 max-w-[85vw] border-r bg-surface shadow-card"
      >
        <Button
          variant="ghost"
          size="icon"
          onClick={onClose}
          aria-label={t.nav.closeMenu}
          className="absolute top-5 right-3"
        >
          <X className="size-5" aria-hidden="true" />
        </Button>
        <SidebarNav onNavigate={onClose} />
      </div>
    </div>
  );
}
