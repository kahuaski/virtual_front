"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { useAuth } from "@/hooks/auth/use-auth";
import { canAccessAdminPanel } from "@/lib/auth/panel-access";
import { reportUnexpectedError } from "@/lib/ui/alerts";

export function useHomeAuthPanel() {
  const router = useRouter();
  const { status, user, signOut } = useAuth();
  const [signingOut, setSigningOut] = useState(false);

  const isAdminSession =
    status === "authenticated" && canAccessAdminPanel(user);
  const isRestrictedRole =
    status === "authenticated" && !canAccessAdminPanel(user);

  useEffect(() => {
    if (isAdminSession) {
      router.replace("/dashboard");
    }
  }, [isAdminSession, router]);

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
    status,
    isAdminSession,
    isRestrictedRole,
    signingOut,
    handleSignOut,
  };
}
