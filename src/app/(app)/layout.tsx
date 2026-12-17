import { Suspense, type ReactNode } from "react";
import { Spinner } from "@/components/atoms/spinner";
import { AppShellTemplate } from "@/components/templates/app-shell-template";
import { RequireAuth } from "@/guards/require-auth";
import { RequirePanelAccess } from "@/guards/require-panel-access";

function AppShellFallback() {
  return (
    <div className="flex min-h-dvh items-center justify-center bg-background p-6">
      <div className="flex items-center gap-3 text-sm font-medium text-muted">
        <Spinner />
        <span>Cargando panel…</span>
      </div>
    </div>
  );
}

export default function AppLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={<AppShellFallback />}>
      <RequireAuth>
        <RequirePanelAccess>
          <AppShellTemplate>{children}</AppShellTemplate>
        </RequirePanelAccess>
      </RequireAuth>
    </Suspense>
  );
}
