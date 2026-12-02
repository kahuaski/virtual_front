import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { InventoryWorkspace } from "@/components/organisms/inventory/inventory-workspace";
import { useAuth } from "@/hooks/auth/use-auth";
import { inventoryService } from "@/services/inventory.service";
import { productsService } from "@/services/products.service";
import { createAuthValue, createProduct } from "@/test/factories";

vi.mock("@/hooks/auth/use-auth", () => ({ useAuth: vi.fn() }));
vi.mock("@/services/products.service", () => ({
  productsService: { list: vi.fn() },
}));
vi.mock("@/services/inventory.service", () => ({
  inventoryService: {
    listMovements: vi.fn(),
    recordMovement: vi.fn(),
    update: vi.fn(),
  },
}));
vi.mock("@/services/tenants.service", () => ({
  tenantsService: { list: vi.fn() },
}));

describe("InventoryWorkspace", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(useAuth).mockReturnValue(
      createAuthValue({
        permissions: ["catalog:read", "catalog:write"],
      }),
    );
    vi.mocked(productsService.list).mockResolvedValue({
      items: [
        createProduct({
          id: "prod-1",
          name: "Camisa Lino",
          slug: "camisa-lino",
          inventory: {
            stock: 8,
            minStock: 5,
            maxStock: 50,
            unitPriceAmount: "45.00",
            currency: "USD",
          },
          status: {
            catalogStatus: "ACTIVE",
            stockStatus: "IN_STOCK",
            salesStatus: "NONE",
          },
          availability: {
            physicalStock: 8,
            pendingQuantity: 2,
            availableToSell: 6,
            minStock: 5,
            maxStock: 50,
            availableUnits: null,
            reservedUnits: null,
            soldUnits: null,
          },
        }),
      ],
      page: 1,
      limit: 10,
      total: 1,
    });
    vi.mocked(inventoryService.listMovements).mockResolvedValue({
      items: [],
      page: 1,
      limit: 15,
      total: 0,
    });
  });

  it("muestra productos con disponibilidad real y registra un movimiento manual de Kardex", async () => {
    vi.mocked(inventoryService.recordMovement).mockResolvedValueOnce({
      inventory: {
        id: "inv-1",
        tenantId: "tenant-1",
        productId: "prod-1",
        stock: 13,
        minStock: 5,
        maxStock: 50,
        unitPriceAmount: "45.00",
        currency: "USD",
        createdAt: "",
        updatedAt: "",
      },
      movement: {
        id: "mov-1",
        tenantId: "tenant-1",
        productId: "prod-1",
        quantity: 5,
        reason: "RESTOCK",
        createdAt: "2026-01-01T00:00:00.000Z",
      },
    });

    render(<InventoryWorkspace />);

    expect(await screen.findByText("Camisa Lino")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Gestionar" }));
    expect(
      await screen.findByText(/registrar movimiento de kardex/i),
    ).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText("Cantidad"), {
      target: { value: "5" },
    });
    fireEvent.click(
      screen.getByRole("button", { name: "Registrar movimiento" }),
    );

    await waitFor(() => {
      expect(inventoryService.recordMovement).toHaveBeenCalledWith("prod-1", {
        tenantId: undefined,
        quantity: 5,
        reason: "RESTOCK",
      });
    });
  });
});
