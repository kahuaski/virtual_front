"use client";

import type { ReactNode } from "react";
import { StateCard } from "@/components/molecules/state-card";
import { usePermission } from "@/hooks/auth/use-permission";
import type { Permission } from "@/types/api";

interface RequirePermissionProps {
  permission: Permission;
  children: ReactNode;
}

export function RequirePermission({
  permission,
  children,
}: RequirePermissionProps) {
  const { isAuthenticated, allowed } = usePermission(permission);

  if (!isAuthenticated) {
    return null;
  }

  if (!allowed) {
    return (
      <div className="flex flex-1 items-center justify-center py-12">
        <StateCard
          tone="danger"
          title="Acceso no disponible"
          titleAs="h1"
          message={`Tu usuario no tiene el permiso ${permission}. Solicítalo a un administrador de tu empresa.`}
          role="alert"
          className="w-full max-w-md"
        />
      </div>
    );
  }

  return <>{children}</>;
}
