import Link from "next/link";
import type { ReactNode } from "react";

export interface NavLinkProps {
  href: string;
  label: string;
  active: boolean;
  trailing?: ReactNode;
  className?: string;
}

export function NavLink({
  href,
  label,
  active,
  trailing,
  className = "",
}: NavLinkProps) {
  const stateClasses = active
    ? "border-primary-line bg-surface text-primary-strong"
    : "border-transparent text-muted hover:border-line hover:text-foreground";

  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={`rounded-ui border px-3 py-2 text-sm font-medium transition ${stateClasses} ${trailing ? "flex items-center justify-between" : ""} ${className}`.trim()}
    >
      <span>{label}</span>
      {trailing}
    </Link>
  );
}
