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
import { reportsService } from "@/services/reports.service";
import { createAuthValue, createProduct } from "@/test/factories";

const router = vi.hoisted(() => ({ pathname: "/dashboard" }));

vi.mock("next/navigation", () => ({ usePathname: () => router.pathname }));

vi.mock("@/hooks/auth/use-auth", () => ({ useAuth: vi.fn() }));
vi.mock("@/services/products.service", () => ({
  productsService: { list: vi.fn() },
}));
vi.mock("@/services/reports.service", () => ({
  reportsService: {
    sales: vi.fn(),
    analyticsActivityHeatmap: vi.fn(),
  },
}));
vi.mock("@/services/tenants.service", () => ({
  tenantsService: { list: vi.fn() },
}));

const mockUseAuth = vi.mocked(useAuth);
const mockProductsList = vi.mocked(productsService.list);
const mockSales = vi.mocked(reportsService.sales);
const mockHeatmap = vi.mocked(reportsService.analyticsActivityHeatmap);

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
    mockSales.mockResolvedValue({
      summary: {
        currency: "USD",
        grossRevenue: "1800.00",
        discounts: "80.00",
        netRevenue: "1720.00",
        unitsSold: 42,
        ordersCount: 37,
        pendingOrdersCount: 4,
        pendingAmount: "120.00",
        cancelledOrdersCount: 1,
        returnedUnits: 0,
        returnedAmount: "0.00",
        creditNotesCount: 0,
        averageTicket: "46.49",
      },
      items: [
        {
          bucket: new Date().toISOString().slice(0, 10),
          productId: null,
          productName: null,
          unitsSold: 10,
          grossRevenue: "500.00",
          discounts: "20.00",
          netRevenue: "480.00",
          ordersCount: 9,
          returnedUnits: 0,
          returnedAmount: "0.00",
        },
      ],
      page: 1,
      limit: 100,
      total: 1,
    });
    mockHeatmap.mockResolvedValue({
      from: "2026-11-23T00:00:00.000Z",
      to: "2026-12-23T00:00:00.000Z",
      timezoneOffsetMinutes: -300,
      totalVisits: 95,
      totalProductViews: 48,
      totalOrders: 7,
      peakDayOfWeek: 5,
      peakHour: 19,
      cells: [
        {
          dayOfWeek: 5,
          hour: 19,
          visits: 35,
          productViews: 20,
          ordersCount: 4,
          intensity: 100,
        },
        {
          dayOfWeek: 1,
          hour: 10,
          visits: 14,
          productViews: 5,
          ordersCount: 1,
          intensity: 30,
        },
      ],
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
      within(nav).queryByRole("link", { name: /productos/i }),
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
      within(nav).getByRole("link", { name: /productos/i }),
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
    expect(screen.queryByText("Lista de productos")).not.toBeInTheDocument();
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

    expect(screen.getByText("Lista de productos")).toBeInTheDocument();
    await waitFor(() => {
      expect(screen.getByText("Chaqueta Urbana")).toBeInTheDocument();
      expect(screen.getByText("12")).toBeInTheDocument();
    });

    expect(await screen.findByText("Ventas de la tienda")).toBeInTheDocument();
    expect(
      screen.getByRole("img", { name: /Evolución de ventas de la tienda/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/en ventas durante 30 días \(37 órdenes\)/i),
    ).toBeInTheDocument();

    expect(
      await screen.findByText("Mapa de calor por niveles"),
    ).toBeInTheDocument();
    expect(screen.getByText("Vie · 19:00")).toBeInTheDocument();
    expect(screen.getByText(/Nivel 4 · Pico máximo/i)).toBeInTheDocument();
    expect(screen.getByText(/Cómo leer los niveles/i)).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole("button", {
        name: /Lun 09:00–12:00 — Nivel 2 · Media, 14 visitas, 1 órdenes/i,
      }),
    );
    expect(screen.getByText(/Nivel 2 · Media/i)).toBeInTheDocument();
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
