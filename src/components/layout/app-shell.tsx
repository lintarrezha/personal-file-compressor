"use client";

import { useCallback, useRef, useState, type ReactNode } from "react";
import { Menu } from "lucide-react";
import { Brand } from "@/components/common/brand";
import { MobileDrawer } from "@/components/navigation/mobile-drawer";
import { SidebarNav } from "@/components/navigation/sidebar-nav";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/hooks/use-language";

export function AppShell({ children }: { children: ReactNode }) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const closeDrawer = useCallback(() => setDrawerOpen(false), []);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const { t } = useLanguage();

  return (
    <div className="min-h-dvh">
      {/* Desktop: permanent 240px sidebar */}
      <aside className="fixed inset-y-0 left-0 hidden w-60 border-r bg-surface lg:block">
        <SidebarNav />
      </aside>

      <div className="flex min-h-dvh min-w-0 flex-col lg:pl-60">
        {/* Mobile: top bar with menu button */}
        <header className="sticky top-0 z-30 flex h-14 items-center gap-2 border-b bg-background px-3 lg:hidden">
          <Button
            ref={menuButtonRef}
            variant="ghost"
            size="icon"
            aria-label={t.nav.openMenu}
            aria-expanded={drawerOpen}
            aria-controls="mobile-drawer"
            onClick={() => setDrawerOpen(true)}
          >
            <Menu className="size-5" aria-hidden="true" />
          </Button>
          <Brand />
        </header>

        <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8 sm:px-8 lg:py-12">
          {children}
        </main>
      </div>

      <MobileDrawer
        open={drawerOpen}
        onClose={closeDrawer}
        returnFocusRef={menuButtonRef}
      />
    </div>
  );
}
