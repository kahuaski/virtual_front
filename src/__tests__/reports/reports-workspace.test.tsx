import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ReportsWorkspace } from "@/components/organisms/reports/reports-workspace";
import { useAuth } from "@/hooks/auth/use-auth";
import { reportsService } from "@/services/reports.service";
import { createAuthValue } from "@/test/factories";

vi.mock("@/hooks/auth/use-auth", () => ({ useAuth: vi.fn() }));
vi.mock("@/services/reports.service", () => ({
  reportsService: {
    sales: vi.fn(),
    inventory: vi.fn(),
    inventoryMovements: vi.fn(),
  },
}));
vi.mock("@/services/tenants.service", () => ({
  tenantsService: { list: vi.fn() },
}));

describe("ReportsWorkspace", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(useAuth).mockReturnValue(
      createAuthValue({
        permissions: ["reports:read"],
      }),
    );
    vi.mocked(reportsService.sales).mockResolvedValue({
      summary: {
        currency: "USD",
        grossRevenue: "500.00",
        discounts: "25.00",
        netRevenue: "475.00",
        unitsSold: 10,
        ordersCount: 5,
        pendingOrdersCount: 1,
        pendingAmount: "50.00",
        cancelledOrdersCount: 0,
        returnedUnits: 0,
        returnedAmount: "0.00",
        creditNotesCount: 0,
        averageTicket: "95.00",
      },
      items: [
        {
          bucket: "2026-01-10",
          productId: null,
          productName: null,
          unitsSold: 10,
          grossRevenue: "500.00",
          discounts: "25.00",
          netRevenue: "475.00",
          ordersCount: 5,
          returnedUnits: 0,
          returnedAmount: "0.00",
        },
      ],
      page: 1,
      limit: 15,
      total: 1,
    });
    vi.mocked(reportsService.inventory).mockResolvedValue({
      currency: "USD",
      inventoryValueAtPrice: "1200.00",
      totalPhysicalStock: 40,
      totalPendingQuantity: 3,
      totalAvailableToSell: 37,
      outOfStockCount: 1,
      unitsByStatus: {
        AVAILABLE: 4,
        RESERVED: 1,
        SOLD: 2,
        DAMAGED: 0,
        RETURNED: 0,
      },
      stockItems: {
        items: [],
        page: 1,
        limit: 15,
        total: 0,
      },
      lowStockItems: [],
    });
    vi.mocked(reportsService.inventoryMovements).mockResolvedValue({
      items: [],
      page: 1,
      limit: 15,
      total: 0,
    });
  });

  it("muestra reporte de ventas y permite cambiar a valoración de inventario y Kardex global", async () => {
    render(<ReportsWorkspace />);

    expect(await screen.findByText("475.00 USD")).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole("tab", { name: "Valoración de inventario" }),
    );
    expect(await screen.findByText("1200.00 USD")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("tab", { name: "Kardex global" }));
    await waitFor(() => {
      expect(reportsService.inventoryMovements).toHaveBeenCalled();
    });
  });
});
