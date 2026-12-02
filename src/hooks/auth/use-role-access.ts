"use client";

import { useAuth } from "@/hooks/auth/use-auth";
import type { Role } from "@/types/api";

export function useRoleAccess(allowedRoles: Role[]) {
  const { status, user } = useAuth();
  const isAuthenticated = status === "authenticated";

  return {
    isAuthenticated,
    allowed:
      isAuthenticated && Boolean(user && allowedRoles.includes(user.role)),
    currentRole: user?.role ?? null,
  };
}
