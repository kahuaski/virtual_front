"use client";

import { useCallback, useState } from "react";
import { useAuth } from "@/hooks/auth/use-auth";
import { canAccessAdminPanel } from "@/lib/auth/panel-access";
import { reportUnexpectedError } from "@/lib/ui/alerts";

export function usePanelAccess() {
  const { status, user, signOut } = useAuth();
  const [signingOut, setSigningOut] = useState(false);

  const isAuthenticated = status === "authenticated";
  const allowed = isAuthenticated && canAccessAdminPanel(user);

  const handleSignOut = useCallback(async () => {
    setSigningOut(true);

    try {
      await signOut();
    } catch (caught) {
      reportUnexpectedError(caught);
    } finally {
      setSigningOut(false);
    }
  }, [signOut]);

  return {
    isAuthenticated,
    allowed,
    signingOut,
    handleSignOut,
  };
}
