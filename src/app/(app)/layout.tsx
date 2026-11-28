import type { ReactNode } from "react";
import { AppShellTemplate } from "@/components/templates/app-shell-template";
import { RequireAuth } from "@/guards/require-auth";

export default function AppLayout({ children }: { children: ReactNode }) {
  return (
    <RequireAuth>
      <AppShellTemplate>{children}</AppShellTemplate>
    </RequireAuth>
  );
}
