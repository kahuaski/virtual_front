import type { ReactNode } from "react";
import { RequirePermission } from "@/guards/require-permission";

export default function ProductDetailLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <RequirePermission permission="catalog:read">{children}</RequirePermission>
  );
}
