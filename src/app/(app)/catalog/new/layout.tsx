import type { ReactNode } from "react";
import { RequirePermission } from "@/guards/require-permission";

export default function NewCatalogProductLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <RequirePermission permission="catalog:write">{children}</RequirePermission>
  );
}
