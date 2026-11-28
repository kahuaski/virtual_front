"use client";

import { useCallback, useState } from "react";
import { useAuth } from "@/hooks/auth/use-auth";
import { reportUnexpectedError } from "@/lib/ui/alerts";

export function useAuthStatus() {
  const { status, user, permissions, hasPermission, refreshSession, signOut } =
    useAuth();
  const [busy, setBusy] = useState(false);

  const handleRefresh = useCallback(async () => {
    setBusy(true);

    try {
      await refreshSession();
    } catch (caught) {
      reportUnexpectedError(caught);
    } finally {
      setBusy(false);
    }
  }, [refreshSession]);

  const handleSignOut = useCallback(async () => {
    setBusy(true);

    try {
      await signOut();
    } catch (caught) {
      reportUnexpectedError(caught);
    } finally {
      setBusy(false);
    }
  }, [signOut]);

  return {
    status,
    user,
    permissions,
    canReadCatalog: hasPermission("catalog:read"),
    busy,
    handleRefresh,
    handleSignOut,
  };
}
