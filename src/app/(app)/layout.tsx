import type { ReactNode } from "react";
import { AppShellTemplate } from "@/components/templates/app-shell-template";
import { RequireAuth } from "@/guards/require-auth";
import { RequirePanelAccess } from "@/guards/require-panel-access";

export default function AppLayout({ children }: { children: ReactNode }) {
  return (
    <RequireAuth>
      <RequirePanelAccess>
        <AppShellTemplate>{children}</AppShellTemplate>
      </RequirePanelAccess>
    </RequireAuth>
  );
}
