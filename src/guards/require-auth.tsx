"use client";

import type { ReactNode } from "react";
import { StateCard } from "@/components/molecules/state-card";
import { useRequireAuth } from "@/hooks/auth/use-require-auth";

interface RequireAuthProps {
  children: ReactNode;
}

export function RequireAuth({ children }: RequireAuthProps) {
  const { status } = useRequireAuth();

  if (status === "loading") {
    return (
      <main className="flex flex-1 items-center justify-center bg-background px-6">
        <StateCard
          message="Verificando sesión…"
          role="status"
          className="w-full max-w-md"
        />
      </main>
    );
  }

  if (status === "unauthenticated") {
    return null;
  }

  return <>{children}</>;
}
