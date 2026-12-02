import type { ReactNode } from "react";
import { RequirePermission } from "@/guards/require-permission";

export default function OrdersLayout({ children }: { children: ReactNode }) {
  return (
    <RequirePermission permission="sales:read">{children}</RequirePermission>
  );
}
