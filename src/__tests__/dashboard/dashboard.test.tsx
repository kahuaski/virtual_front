import { render, screen, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { DashboardNavbar } from "@/components/organisms/dashboard/dashboard-navbar";
import { DashboardOverview } from "@/components/organisms/dashboard/dashboard-overview";
import { DashboardSidebar } from "@/components/organisms/dashboard/dashboard-sidebar";
import {
  getAuthorizedNavItems,
  isNavLinkActive,
} from "@/lib/navigation/dashboard-navigation";
import { useAuth } from "@/hooks/auth/use-auth";
import { createAuthValue } from "@/test/factories";

const router = vi.hoisted(() => ({ pathname: "/dashboard" }));

vi.mock("next/navigation", () => ({ usePathname: () => router.pathname }));

vi.mock("@/hooks/auth/use-auth", () => ({ useAuth: vi.fn() }));

const mockUseAuth = vi.mocked(useAuth);

describe("navegación del dashboard", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    router.pathname = "/dashboard";
    mockUseAuth.mockReturnValue(createAuthValue());
  });

  it("filtra enlaces por permiso en la barra superior", () => {
    mockUseAuth.mockReturnValue(
      createAuthValue({ permissions: [], hasPermission: () => false }),
    );
    render(<DashboardNavbar />);

    const nav = screen.getByRole("navigation", {
      name: "Navegación principal móvil",
    });
    expect(
      within(nav).getByRole("link", { name: /dashboard/i }),
    ).toHaveAttribute("aria-current", "page");
    expect(
      within(nav).queryByRole("link", { name: /catálogo/i }),
    ).not.toBeInTheDocument();
  });

  it("marca como activa la ruta hija en el sidebar", () => {
    router.pathname = "/catalog/1";
    mockUseAuth.mockReturnValue(
      createAuthValue({
        permissions: ["catalog:read"],
        hasPermission: () => true,
      }),
    );
    render(<DashboardSidebar />);

    const nav = screen.getByRole("navigation", {
      name: "Navegación principal del panel",
    });
    expect(
      within(nav).getByRole("link", { name: /catálogo/i }),
    ).toHaveAttribute("aria-current", "page");
  });

  it("muestra datos de sesión y acceso rápido según permisos", () => {
    mockUseAuth.mockReturnValue(
      createAuthValue({ permissions: [], hasPermission: () => false }),
    );
    render(<DashboardOverview />);

    expect(screen.getByText("ana@example.com")).toBeInTheDocument();
    expect(screen.getByText("TENANT_ADMIN")).toBeInTheDocument();
    expect(screen.queryByText("Productos y precios")).not.toBeInTheDocument();
  });

  it("muestra el acceso rápido al catálogo con permiso", () => {
    mockUseAuth.mockReturnValue(
      createAuthValue({
        permissions: ["catalog:read"],
        hasPermission: () => true,
      }),
    );
    render(<DashboardOverview />);

    expect(screen.getByText("Productos y precios")).toBeInTheDocument();
  });

  it("aplica reglas de autorización y ruta activa del helper", () => {
    const items = [
      { href: "/dashboard", label: "Dashboard" },
      {
        href: "/catalog",
        label: "Catálogo",
        requiredPermission: "catalog:read" as const,
      },
    ];

    expect(getAuthorizedNavItems(items, () => false)).toHaveLength(1);
    expect(getAuthorizedNavItems(items, () => true)).toHaveLength(2);
    expect(isNavLinkActive("/", "/")).toBe(true);
    expect(isNavLinkActive("/dashboard", "/")).toBe(false);
    expect(isNavLinkActive("/catalog/1", "/catalog")).toBe(true);
  });
});
