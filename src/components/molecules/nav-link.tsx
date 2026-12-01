import Link from "next/link";
import type { ReactNode } from "react";

export interface NavLinkProps {
  href: string;
  label: string;
  active: boolean;
  icon?: ReactNode;
  trailing?: ReactNode;
  variant?: "subtle" | "solid";
  className?: string;
}

export function NavLink({
  href,
  label,
  active,
  icon,
  trailing,
  variant = "subtle",
  className = "",
}: NavLinkProps) {
  const stateClasses = active
    ? variant === "solid"
      ? "border-primary bg-primary text-primary-foreground shadow-low"
      : "border-primary-line bg-primary-soft text-primary-strong"
    : "border-transparent text-muted hover:border-line hover:bg-primary-soft/50 hover:text-foreground";

  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={`flex items-center justify-between gap-2.5 rounded-ui border px-3 py-2 text-sm font-medium transition ${stateClasses} ${className}`.trim()}
    >
      <span className="flex min-w-0 items-center gap-2.5">
        {icon ? <span className="shrink-0">{icon}</span> : null}
        <span className="truncate">{label}</span>
      </span>
      {trailing}
    </Link>
  );
}
