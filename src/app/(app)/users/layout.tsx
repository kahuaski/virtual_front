import type { ReactNode } from "react";
import { RequirePermission } from "@/guards/require-permission";

export default function UsersLayout({ children }: { children: ReactNode }) {
  return (
    <RequirePermission permission="users:read">{children}</RequirePermission>
  );
}
