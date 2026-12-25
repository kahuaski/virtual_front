import type { ReactNode } from "react";
import { RequirePermission } from "@/guards/require-permission";

export default function SaleNotesLayout({ children }: { children: ReactNode }) {
  return (
    <RequirePermission permission="billing:read">{children}</RequirePermission>
  );
}
