import { renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { useAuth } from "@/hooks/auth/use-auth";
import { useDashboardNavigation } from "@/hooks/dashboard/use-dashboard-navigation";
import { useDashboardOverview } from "@/hooks/dashboard/use-dashboard-overview";

let pathnameMock = "/catalog/item-1";

vi.mock("next/navigation", () => ({
  usePathname: () => pathnameMock,
}));

vi.mock("@/hooks/auth/use-auth", () => ({
  useAuth: vi.fn(),
}));

describe("hooks de dashboard", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    pathnameMock = "/catalog/item-1";
  });

  it("filtra navegación y accesos rápidos según permisos activos", () => {
    vi.mocked(useAuth).mockReturnValue({
      status: "authenticated",
      user: {
        id: "u1",
        email: "maria@llmatiba.com",
        role: "CUSTOMER",
        tenantId: "t1",
        createdAt: "",
        updatedAt: "",
        permissions: [],
      },
      permissions: [],
      signIn: vi.fn(),
      signOut: vi.fn(),
      refreshSession: vi.fn(),
      hasPermission: vi.fn(() => false),
    });

    const nav = renderHook(() => useDashboardNavigation());
    expect(nav.result.current.items.map((item) => item.href)).toEqual([
      "/dashboard",
    ]);
    expect(nav.result.current.userInitial).toBe("M");

    const overview = renderHook(() => useDashboardOverview());
    expect(overview.result.current.quickLinks).toHaveLength(0);
  });

  it("marca activo Catálogo en subrutas cuando tiene catalog:read", () => {
    vi.mocked(useAuth).mockReturnValue({
      status: "authenticated",
      user: {
        id: "u1",
        email: "admin@llmatiba.com",
        role: "TENANT_ADMIN",
        tenantId: "t1",
        createdAt: "",
        updatedAt: "",
        permissions: ["catalog:read"],
      },
      permissions: ["catalog:read"],
      signIn: vi.fn(),
      signOut: vi.fn(),
      refreshSession: vi.fn(),
      hasPermission: vi.fn((permission) => permission === "catalog:read"),
    });

    const nav = renderHook(() => useDashboardNavigation());
    const catalogItem = nav.result.current.items.find(
      (item) => item.href === "/catalog",
    );

    expect(catalogItem?.active).toBe(true);

    const overview = renderHook(() => useDashboardOverview());
    expect(overview.result.current.quickLinks).toHaveLength(1);
  });
});
