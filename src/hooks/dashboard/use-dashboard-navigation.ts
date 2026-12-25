"use client";

import { usePathname } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useAuth } from "@/hooks/auth/use-auth";
import { BRAND } from "@/lib/branding";
import {
  dashboardNavItems,
  getAuthorizedNavItems,
  isNavLinkActive,
} from "@/lib/navigation/dashboard-navigation";
import { reportUnexpectedError } from "@/lib/ui/alerts";

export function useDashboardNavigation() {
  const { user, status, permissions, hasPermission, signOut } = useAuth();
  const pathname = usePathname();
  const [signingOut, setSigningOut] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const items = useMemo(
    () =>
      getAuthorizedNavItems(
        dashboardNavItems,
        hasPermission,
        user?.role ?? null,
      ).map((item) => ({
        ...item,
        active: isNavLinkActive(pathname, item.href),
      })),
    [hasPermission, pathname, user?.role],
  );

  const openMobileMenu = useCallback(() => setMobileMenuOpen(true), []);
  const closeMobileMenu = useCallback(() => setMobileMenuOpen(false), []);
  const toggleMobileMenu = useCallback(
    () => setMobileMenuOpen((open) => !open),
    [],
  );

  useEffect(() => {
    if (!mobileMenuOpen) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMobileMenuOpen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [mobileMenuOpen]);

  const handleSignOut = useCallback(async () => {
    setSigningOut(true);

    try {
      await signOut();
      setMobileMenuOpen(false);
    } catch (caught) {
      reportUnexpectedError(caught);
    } finally {
      setSigningOut(false);
    }
  }, [signOut]);

  const userInitial = (user?.email ?? BRAND.name).charAt(0).toUpperCase();

  return {
    items,
    user,
    status,
    permissions,
    userInitial,
    signingOut,
    mobileMenuOpen,
    openMobileMenu,
    closeMobileMenu,
    toggleMobileMenu,
    handleSignOut,
  };
}
