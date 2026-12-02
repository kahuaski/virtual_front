"use client";

import type { ReactNode } from "react";
import { StateCard } from "@/components/molecules/state-card";
import { useRoleAccess } from "@/hooks/auth/use-role-access";
import type { Role } from "@/types/api";

interface RequireRoleProps {
  roles: Role[];
  children: ReactNode;
}

export function RequireRole({ roles, children }: RequireRoleProps) {
  const { isAuthenticated, allowed } = useRoleAccess(roles);

  if (!isAuthenticated) {
    return null;
  }

  if (!allowed) {
    return (
      <div className="flex flex-1 items-center justify-center py-12">
        <StateCard
          tone="danger"
          title="Acceso restringido"
          titleAs="h1"
          message={`Esta sección requiere uno de los roles autorizados (${roles.join(", ")}).`}
          role="alert"
          className="w-full max-w-md"
        />
      </div>
    );
  }

  return <>{children}</>;
}
