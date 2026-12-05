"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronDown, Lock } from "lucide-react";
import { Brand } from "@/components/common/brand";
import { LanguageSwitcher } from "@/components/common/language-switcher";
import { NAV_SECTIONS, type NavGroupItem, type NavLinkItem } from "@/config/nav";
import { useLanguage } from "@/hooks/use-language";
import { cn } from "@/lib/utils/cn";

function isActive(pathname: string, href: string): boolean {
  return href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);
}

function NavLink({
  item,
  pathname,
  onNavigate,
  nested = false,
}: {
  item: NavLinkItem;
  pathname: string;
  onNavigate?: () => void;
  nested?: boolean;
}) {
  const { t } = useLanguage();
  const active = isActive(pathname, item.href);
  const Icon = item.icon;
  return (
    <Link
      href={item.href}
      onClick={onNavigate}
      aria-current={active ? "page" : undefined}
      className={cn(
        "flex min-h-10 items-center gap-3 rounded-control px-3 text-sm font-medium transition-colors",
        nested && "pl-4",
        active
          ? "bg-background text-foreground shadow-card"
          : "text-muted-foreground hover:bg-background/60 hover:text-foreground",
      )}
    >
      <Icon className="size-4.5 shrink-0" aria-hidden="true" />
      {t.nav[item.labelKey]}
    </Link>
  );
}

function NavGroup({
  group,
  pathname,
  onNavigate,
}: {
  group: NavGroupItem;
  pathname: string;
  onNavigate?: () => void;
}) {
  const { t } = useLanguage();
  const [collapsed, setCollapsed] = useState(false);
  const hasActiveChild = group.children.some((c) => isActive(pathname, c.href));
  // The group is always open while one of its pages is the current page.
  const open = !collapsed || hasActiveChild;
  const Icon = group.icon;
  const listId = `nav-group-${group.labelKey}`;

  return (
    <li>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={listId}
        onClick={() => setCollapsed(open)}
        className="flex min-h-10 w-full cursor-pointer items-center gap-3 rounded-control px-3 text-sm font-medium text-muted-foreground transition-colors hover:bg-background/60 hover:text-foreground"
      >
        <Icon className="size-4.5 shrink-0" aria-hidden="true" />
        <span className="flex-1 text-left">{t.nav[group.labelKey]}</span>
        <ChevronDown
          className={cn("size-4 transition-transform", !open && "-rotate-90")}
          aria-hidden="true"
        />
      </button>
      {open ? (
        <ul id={listId} className="mt-1 ml-5 space-y-1 border-l pl-2">
          {group.children.map((child) => (
            <li key={child.href}>
              <NavLink item={child} pathname={pathname} onNavigate={onNavigate} nested />
            </li>
          ))}
        </ul>
      ) : null}
    </li>
  );
}

// The full sidebar content. Used by the desktop sidebar and the mobile drawer.
export function SidebarNav({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  const { t } = useLanguage();

  return (
    <div className="flex h-full flex-col">
      <div className="px-5 pt-6 pb-4">
        <Brand onClick={onNavigate} />
      </div>

      <nav aria-label={t.nav.main} className="flex-1 overflow-y-auto px-3 pb-6">
        {NAV_SECTIONS.map((section) => (
          <div key={section.labelKey} className="mt-6 first:mt-2">
            <p className="px-3 pb-2 text-xs font-medium text-muted-foreground">
              {t.nav[section.labelKey]}
            </p>
            <ul className="space-y-1">
              {section.items.map((item) =>
                item.type === "group" ? (
                  <NavGroup
                    key={item.labelKey}
                    group={item}
                    pathname={pathname}
                    onNavigate={onNavigate}
                  />
                ) : (
                  <li key={item.href}>
                    <NavLink item={item} pathname={pathname} onNavigate={onNavigate} />
                  </li>
                ),
              )}
            </ul>
          </div>
        ))}
      </nav>

      <div className="space-y-3 border-t px-5 py-4 text-xs text-muted-foreground">
        <LanguageSwitcher />
        <div className="flex items-center gap-2">
          <Lock className="size-3.5 shrink-0" aria-hidden="true" />
          {t.nav.filesStayOnDevice}
        </div>
      </div>
    </div>
  );
}
