import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { SITE } from "@/config/site";

export function Brand({ onClick }: { onClick?: () => void }) {
  return (
    <Link href="/" onClick={onClick} className="flex items-center gap-2.5">
      <span className="grid size-8 place-items-center rounded-control bg-primary text-primary-foreground">
        <ShieldCheck className="size-4.5" aria-hidden="true" />
      </span>
      <span className="text-base font-semibold tracking-tight">
        {SITE.name}
      </span>
    </Link>
  );
}
