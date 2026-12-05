import Image from "next/image";
import Link from "next/link";
import { SITE } from "@/config/site";

export function Brand({ onClick }: { onClick?: () => void }) {
  return (
    <Link href="/" onClick={onClick} className="flex items-center gap-2.5">
      {/* Logo Privy. alt kosong karena nama aplikasi sudah tertulis di sebelahnya. */}
      <Image
        src="/brand/privy-icon.png"
        alt=""
        width={32}
        height={32}
        className="size-8"
      />
      <span className="text-base font-semibold tracking-tight">
        {SITE.name}
      </span>
    </Link>
  );
}
