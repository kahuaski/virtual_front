import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { AnalyticsWorkspace } from "@/components/organisms/analytics/analytics-workspace";
import { useAuth } from "@/hooks/auth/use-auth";
import { reportsService } from "@/services/reports.service";
import { tenantsService } from "@/services/tenants.service";

vi.mock("@/hooks/auth/use-auth", () => ({
  useAuth: vi.fn(),
}));

vi.mock("@/services/reports.service", () => ({
  reportsService: {
    sales: vi.fn(),
    analyticsFunnel: vi.fn(),
    analyticsAcquisition: vi.fn(),
    analyticsProductRotation: vi.fn(),
    analyticsActivityHeatmap: vi.fn(),
  },
}));

vi.mock("@/services/tenants.service", () => ({
  tenantsService: {
    list: vi.fn(),
  },
}));

describe("AnalyticsWorkspace", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(useAuth).mockReturnValue({
      status: "authenticated",
      user: {
        id: "u1",
        email: "admin@llmatiba.com",
        role: "TENANT_ADMIN",
        tenantId: "t1",
        createdAt: "",
        updatedAt: "",
        permissions: ["reports:read"],
      },
      permissions: ["reports:read"],
      signIn: vi.fn(),
      signOut: vi.fn(),
      refreshSession: vi.fn(),
      hasPermission: vi.fn(() => true),
    });

    vi.mocked(tenantsService.list).mockResolvedValue({
      items: [],
      page: 1,
      limit: 100,
      total: 0,
    });

    vi.mocked(reportsService.sales)
      .mockResolvedValueOnce({
        summary: {
          currency: "USD",
          grossRevenue: "1350.00",
          discounts: "66.00",
          netRevenue: "1284.00",
          unitsSold: 26,
          ordersCount: 18,
          pendingOrdersCount: 8,
          pendingAmount: "210.00",
          cancelledOrdersCount: 2,
          returnedUnits: 0,
          returnedAmount: "0.00",
          creditNotesCount: 0,
          averageTicket: "71.33",
        },
        items: [
          {
            bucket: "2026-12-20",
            productId: null,
            productName: null,
            unitsSold: 5,
            grossRevenue: "230.00",
            discounts: "10.00",
            netRevenue: "220.00",
            ordersCount: 3,
            returnedUnits: 0,
            returnedAmount: "0.00",
          },
        ],
        page: 1,
        limit: 100,
        total: 1,
      })
      .mockResolvedValueOnce({
        summary: {
          currency: "USD",
          grossRevenue: "1200.00",
          discounts: "60.00",
          netRevenue: "1140.00",
          unitsSold: 22,
          ordersCount: 14,
          pendingOrdersCount: 3,
          pendingAmount: "80.00",
          cancelledOrdersCount: 1,
          returnedUnits: 0,
          returnedAmount: "0.00",
          creditNotesCount: 0,
          averageTicket: "81.43",
        },
        items: [],
        page: 1,
        limit: 100,
        total: 0,
      });

    vi.mocked(reportsService.analyticsFunnel).mockResolvedValue({
      from: "2026-11-03T00:00:00.000Z",
      to: "2026-12-03T00:00:00.000Z",
      overallConversionPercent: 4.5,
      steps: [
        {
          step: "PAGE_VIEW",
          label: "Visitas a tienda",
          eventsCount: 300,
          uniqueSessions: 200,
          conversionFromPreviousPercent: 100,
          conversionFromStartPercent: 100,
        },
        {
          step: "ORDER_PAID",
          label: "Órdenes pagadas",
          eventsCount: 9,
          uniqueSessions: 9,
          conversionFromPreviousPercent: 45,
          conversionFromStartPercent: 4.5,
        },
      ],
    });

    vi.mocked(reportsService.analyticsAcquisition).mockResolvedValue({
      from: "2026-11-03T00:00:00.000Z",
      to: "2026-12-03T00:00:00.000Z",
      currency: "USD",
      totalSessions: 200,
      totalOrders: 12,
      totalRevenue: "840.00",
      channels: [
        {
          source: "instagram",
          uniqueSessions: 120,
          pageViews: 180,
          productClicks: 65,
          addToCarts: 22,
          ordersCount: 8,
          paidOrdersCount: 6,
          revenue: "520.00",
          conversionRatePercent: 5,
        },
      ],
    });

    vi.mocked(reportsService.analyticsProductRotation).mockResolvedValue({
      from: "2026-11-03T00:00:00.000Z",
      to: "2026-12-03T00:00:00.000Z",
      periodDays: 7,
      items: [
        {
          productId: "p1",
          name: "Camiseta Oversize",
          slug: "camiseta-oversize",
          kind: "STOCK",
          views: 140,
          clicks: 56,
          ctrPercent: 40,
          addToCarts: 18,
          unitsSold: 12,
          revenue: "360.00",
          currentStock: 4,
          rotationIndex: 3,
          estimatedDaysOfStock: 5,
          viewToPurchaseRatePercent: 8.6,
        },
      ],
    });

    vi.mocked(reportsService.analyticsActivityHeatmap).mockResolvedValue({
      from: "2026-11-03T00:00:00.000Z",
      to: "2026-12-03T00:00:00.000Z",
      timezoneOffsetMinutes: -300,
      totalVisits: 300,
      totalProductViews: 140,
      totalOrders: 12,
      peakDayOfWeek: 5,
      peakHour: 19,
      cells: [
        {
          dayOfWeek: 5,
          hour: 19,
          visits: 42,
          productViews: 25,
          ordersCount: 4,
          intensity: 100,
        },
      ],
    });
  });

  it("renderiza gráficos SSR SVG/CSS comparativos, tarjetas sparkline, embudo, canales UTM, mapa de calor y rotación", async () => {
    const user = userEvent.setup();
    render(<AnalyticsWorkspace />);

    expect(await screen.findByText("Visitas a tienda")).toBeInTheDocument();
    expect(
      screen.getByRole("img", { name: /Gráfico de ventas netas comparativo/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("img", { name: /Distribución de sesiones por canal/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("img", { name: /Tendencia diaria de Órdenes/i }),
    ).toBeInTheDocument();
    expect(screen.getByText(/12\.6%/i)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Ver órdenes/i })).toHaveAttribute(
      "href",
      "/orders",
    );

    expect(screen.getAllByText("Instagram").length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText("Camiseta Oversize")).toBeInTheDocument();
    expect(screen.getByText("Vie · 19:00")).toBeInTheDocument();

    const peakCell = screen.getByRole("button", {
      name: /Vie 19:00 — 42 visitas, 4 órdenes/i,
    });
    await user.click(peakCell);

    expect(
      screen.getByText(/42 visitas · 25 vistas de producto · 4 órdenes/i),
    ).toBeInTheDocument();
  });
});
