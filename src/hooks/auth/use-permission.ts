"use client";

import { useAuth } from "@/hooks/auth/use-auth";
import type { Permission } from "@/types/api";

export function usePermission(permission: Permission) {
  const { status, hasPermission } = useAuth();
  const isAuthenticated = status === "authenticated";

  return {
    isAuthenticated,
    allowed: isAuthenticated && hasPermission(permission),
  };
}
