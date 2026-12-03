import { act, renderHook, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { useAuth } from "@/hooks/auth/use-auth";
import { useDashboardNavigation } from "@/hooks/dashboard/use-dashboard-navigation";
import { useDashboardOverview } from "@/hooks/dashboard/use-dashboard-overview";
import { productsService } from "@/services/products.service";
import { createProduct } from "@/test/factories";

let pathnameMock = "/catalog/item-1";

vi.mock("next/navigation", () => ({
  usePathname: () => pathnameMock,
}));

vi.mock("@/hooks/auth/use-auth", () => ({
  useAuth: vi.fn(),
}));

vi.mock("@/services/products.service", () => ({
  productsService: { list: vi.fn() },
}));

describe("hooks de dashboard", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    pathnameMock = "/catalog/item-1";
    vi.mocked(productsService.list).mockResolvedValue({
      items: [],
      page: 1,
      limit: 5,
      total: 0,
    });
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

  it("marca activo Catálogo en subrutas cuando tiene catalog:read y carga resumen", async () => {
    vi.mocked(productsService.list).mockResolvedValueOnce({
      items: [
        createProduct({
          id: "p1",
          inventory: { stock: 3, unitPriceAmount: "30.00", currency: "USD" },
        }),
      ],
      page: 1,
      limit: 5,
      total: 8,
    });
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
    expect(overview.result.current.quickLinks.map((item) => item.href)).toEqual(
      ["/catalog", "/banners", "/inventory", "/roles"],
    );
    await waitFor(() => {
      expect(overview.result.current.catalogSnapshot.total).toBe(8);
      expect(overview.result.current.catalogSnapshot.criticalCount).toBe(1);
    });
  });

  it("abre y cierra el menú móvil con toggle y tecla Escape", () => {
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
      hasPermission: vi.fn(() => true),
    });

    const { result } = renderHook(() => useDashboardNavigation());
    expect(result.current.mobileMenuOpen).toBe(false);

    act(() => {
      result.current.toggleMobileMenu();
    });
    expect(result.current.mobileMenuOpen).toBe(true);

    act(() => {
      window.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }));
    });
    expect(result.current.mobileMenuOpen).toBe(false);
  });
});
