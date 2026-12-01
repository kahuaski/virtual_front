import type { AuthUser } from "@/types/api";

export function canAccessAdminPanel(user: AuthUser | null): boolean {
  return Boolean(user && user.role !== "CUSTOMER");
}
