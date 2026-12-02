import Link from "next/link";
import type { ReactNode } from "react";
import { navLinkStyles, type NavLinkVariant } from "@/lib/ui/variants";

export interface NavLinkProps {
  href: string;
  label: string;
  active: boolean;
  icon?: ReactNode;
  trailing?: ReactNode;
  variant?: NavLinkVariant;
  className?: string;
}

export function NavLink({
  href,
  label,
  active,
  icon,
  trailing,
  variant = "subtle",
  className,
}: NavLinkProps) {
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={navLinkStyles({ active, variant, className })}
    >
      <span className="flex min-w-0 items-center gap-2.5">
        {icon ? <span className="shrink-0">{icon}</span> : null}
        <span className="truncate">{label}</span>
      </span>
      {trailing}
    </Link>
  );
}
