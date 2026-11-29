import {
  Clock,
  Combine,
  FileDown,
  FileText,
  ImageDown,
  LayoutDashboard,
  Settings,
  type LucideIcon,
} from "lucide-react";

export interface NavLinkItem {
  type: "link";
  label: string;
  href: string;
  icon: LucideIcon;
}

// A group has a title and several links underneath it (PDF Tools).
export interface NavGroupItem {
  type: "group";
  label: string;
  icon: LucideIcon;
  children: NavLinkItem[];
}

export interface NavSection {
  label: string;
  items: (NavLinkItem | NavGroupItem)[];
}

export const NAV_SECTIONS: NavSection[] = [
  {
    label: "Workspace",
    items: [
      { type: "link", label: "Overview", href: "/", icon: LayoutDashboard },
      { type: "link", label: "Image Compressor", href: "/image", icon: ImageDown },
      {
        type: "group",
        label: "PDF Tools",
        icon: FileText,
        children: [
          { type: "link", label: "PDF Compressor", href: "/pdf/compress", icon: FileDown },
          { type: "link", label: "PDF Merger", href: "/pdf/merge", icon: Combine },
        ],
      },
    ],
  },
  {
    label: "Other",
    items: [
      { type: "link", label: "History", href: "/history", icon: Clock },
      { type: "link", label: "Settings", href: "/settings", icon: Settings },
    ],
  },
];
