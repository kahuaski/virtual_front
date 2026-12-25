import type { ReactNode } from "react";
import { RequirePermission } from "@/guards/require-permission";

export default function AuditLayout({ children }: { children: ReactNode }) {
  return (
    <RequirePermission permission="reports:read">{children}</RequirePermission>
  );
}
