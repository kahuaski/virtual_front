import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { DashboardNavbar } from "@/components/organisms/dashboard/dashboard-navbar";
import { DashboardOverview } from "@/components/organisms/dashboard/dashboard-overview";
import { DashboardSidebar } from "@/components/organisms/dashboard/dashboard-sidebar";
import { useAuth } from "@/hooks/auth/use-auth";
import {
  getAuthorizedNavItems,
  isNavLinkActive,
} from "@/lib/navigation/dashboard-navigation";
import { productsService } from "@/services/products.service";
import { createAuthValue, createProduct } from "@/test/factories";

const router = vi.hoisted(() => ({ pathname: "/dashboard" }));

vi.mock("next/navigation", () => ({ usePathname: () => router.pathname }));

vi.mock("@/hooks/auth/use-auth", () => ({ useAuth: vi.fn() }));
vi.mock("@/services/products.service", () => ({
  productsService: { list: vi.fn() },
}));

const mockUseAuth = vi.mocked(useAuth);
const mockProductsList = vi.mocked(productsService.list);

describe("navegación del dashboard", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    router.pathname = "/dashboard";
    mockUseAuth.mockReturnValue(createAuthValue());
    mockProductsList.mockResolvedValue({
      items: [],
      page: 1,
      limit: 5,
      total: 0,
    });
  });

  it("filtra enlaces por permiso en el menú móvil deslizable", () => {
    mockUseAuth.mockReturnValue(
      createAuthValue({ permissions: [], hasPermission: () => false }),
    );
    render(<DashboardNavbar />);

    fireEvent.click(screen.getByRole("button", { name: /abrir menú/i }));

    const nav = screen.getByRole("navigation", {
      name: "Navegación principal móvil",
    });
    expect(
      within(nav).getByRole("link", { name: /visión general/i }),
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
    expect(
      screen.getByRole("button", { name: /cerrar sesión/i }),
    ).toBeInTheDocument();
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

  it("muestra el acceso rápido y pulso reciente del catálogo con permiso", async () => {
    mockProductsList.mockResolvedValueOnce({
      items: [
        createProduct({
          name: "Chaqueta Urbana",
          inventory: { stock: 4, unitPriceAmount: "89.00", currency: "USD" },
        }),
      ],
      page: 1,
      limit: 5,
      total: 12,
    });
    mockUseAuth.mockReturnValue(
      createAuthValue({
        permissions: ["catalog:read"],
        hasPermission: () => true,
      }),
    );
    render(<DashboardOverview />);

    expect(screen.getByText("Productos y precios")).toBeInTheDocument();
    await waitFor(() => {
      expect(screen.getByText("Chaqueta Urbana")).toBeInTheDocument();
      expect(screen.getByText("12")).toBeInTheDocument();
    });
  });

  it("aplica reglas de autorización y ruta activa del helper", () => {
    const items = [
      {
        href: "/dashboard",
        label: "Visión General",
        section: "operations" as const,
        icon: "dashboard" as const,
      },
      {
        href: "/catalog",
        label: "Catálogo y Stock",
        section: "operations" as const,
        icon: "catalog" as const,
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
