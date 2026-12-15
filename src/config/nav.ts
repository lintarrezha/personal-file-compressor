import {
  BookOpen,
  Clock,
  Combine,
  FileDown,
  FileText,
  IdCard,
  ImageDown,
  LayoutDashboard,
  Settings,
  type LucideIcon,
} from "lucide-react";

// Teks menu tidak ditulis di sini. Setiap menu hanya menyimpan "kunci" yang
// dicari di kamus bahasa (src/i18n/messages), sehingga ikut berganti bahasa.
export type NavSectionKey = "workspace" | "other";
export type NavLabelKey =
  | "overview"
  | "imageCompressor"
  | "pdfTools"
  | "pdfCompressor"
  | "pdfMerger"
  | "idPhoto"
  | "guide"
  | "history"
  | "settings";

export interface NavLinkItem {
  type: "link";
  labelKey: NavLabelKey;
  href: string;
  icon: LucideIcon;
}

// A group has a title and several links underneath it (PDF Tools).
export interface NavGroupItem {
  type: "group";
  labelKey: NavLabelKey;
  icon: LucideIcon;
  children: NavLinkItem[];
}

export interface NavSection {
  labelKey: NavSectionKey;
  items: (NavLinkItem | NavGroupItem)[];
}

export const NAV_SECTIONS: NavSection[] = [
  {
    labelKey: "workspace",
    items: [
      { type: "link", labelKey: "overview", href: "/", icon: LayoutDashboard },
      { type: "link", labelKey: "imageCompressor", href: "/image", icon: ImageDown },
      {
        type: "group",
        labelKey: "pdfTools",
        icon: FileText,
        children: [
          { type: "link", labelKey: "pdfCompressor", href: "/pdf/compress", icon: FileDown },
          { type: "link", labelKey: "pdfMerger", href: "/pdf/merge", icon: Combine },
        ],
      },
      { type: "link", labelKey: "idPhoto", href: "/id-photo", icon: IdCard },
    ],
  },
  {
    labelKey: "other",
    items: [
      { type: "link", labelKey: "guide", href: "/guide", icon: BookOpen },
      { type: "link", labelKey: "history", href: "/history", icon: Clock },
      { type: "link", labelKey: "settings", href: "/settings", icon: Settings },
    ],
  },
];
