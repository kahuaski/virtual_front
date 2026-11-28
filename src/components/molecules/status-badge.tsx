import { Badge, type BadgeVariant } from "@/components/atoms/badge";
import type { AuthStatus } from "@/providers/auth-provider";

export const authStatusLabels: Record<AuthStatus, string> = {
  authenticated: "Autenticado",
  loading: "Cargando sesión…",
  unauthenticated: "Sin sesión",
};

const statusVariants: Record<AuthStatus, BadgeVariant> = {
  authenticated: "success",
  loading: "neutral",
  unauthenticated: "danger",
};

export interface StatusBadgeProps {
  status: AuthStatus;
  className?: string;
}

export function StatusBadge({ status, className }: StatusBadgeProps) {
  return (
    <Badge variant={statusVariants[status]} className={className}>
      {authStatusLabels[status]}
    </Badge>
  );
}
