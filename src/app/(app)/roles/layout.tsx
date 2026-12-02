import type { ReactNode } from "react";
import { RequireRole } from "@/guards/require-role";

export default function RolesLayout({ children }: { children: ReactNode }) {
  return (
    <RequireRole roles={["SUPER_ADMIN", "TENANT_ADMIN"]}>
      {children}
    </RequireRole>
  );
}
