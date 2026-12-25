import type { ReactNode } from "react";
import { RequireRole } from "@/guards/require-role";

export default function TenantsLayout({ children }: { children: ReactNode }) {
  return <RequireRole roles={["SUPER_ADMIN"]}>{children}</RequireRole>;
}
