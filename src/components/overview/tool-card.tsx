import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";

interface ToolCardProps {
  href: string;
  title: string;
  description: string;
  formats: string;
  icon: LucideIcon;
  status: string;
}

export function ToolCard({
  href,
  title,
  description,
  formats,
  icon: Icon,
  status,
}: ToolCardProps) {
  return (
    <Link href={href} className="group block rounded-card">
      <Card className="h-full p-5 transition-colors group-hover:bg-surface">
        <div className="mb-4 flex items-center justify-between">
          <span className="grid size-10 place-items-center rounded-control bg-surface text-foreground group-hover:bg-background">
            <Icon className="size-5" aria-hidden="true" />
          </span>
          <Badge>{status}</Badge>
        </div>
        <h2 className="text-base font-semibold">{title}</h2>
        <p className="mt-1 text-sm text-muted-foreground">{description}</p>
        <p className="mt-3 text-xs text-muted-foreground">{formats}</p>
      </Card>
    </Link>
  );
}
