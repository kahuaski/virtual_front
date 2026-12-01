"use client";

import type { ReactNode } from "react";
import { Button } from "@/components/atoms/button";
import { StateCard } from "@/components/molecules/state-card";
import { usePanelAccess } from "@/hooks/auth/use-panel-access";

interface RequirePanelAccessProps {
  children: ReactNode;
}

export function RequirePanelAccess({ children }: RequirePanelAccessProps) {
  const { isAuthenticated, allowed, signingOut, handleSignOut } =
    usePanelAccess();

  if (!isAuthenticated) {
    return null;
  }

  if (!allowed) {
    return (
      <main className="flex flex-1 items-center justify-center bg-background px-6">
        <StateCard
          tone="danger"
          title="Acceso restringido"
          titleAs="h1"
          message="Este panel es exclusivo para administración. Tu cuenta no tiene acceso a esta aplicación."
          role="alert"
          className="w-full max-w-md"
        >
          <Button
            variant="outline"
            size="sm"
            onClick={handleSignOut}
            disabled={signingOut}
          >
            {signingOut ? "Cerrando sesión…" : "Cerrar sesión"}
          </Button>
        </StateCard>
      </main>
    );
  }

  return <>{children}</>;
}
