import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ProductUnitsPanel } from "@/components/organisms/catalog/product-units-panel";
import { productUnitsService } from "@/services/product-units.service";
import type { ProductUnit } from "@/types/api";

vi.mock("@/services/product-units.service", () => ({
  productUnitsService: {
    list: vi.fn(),
    create: vi.fn(),
    transitionStatus: vi.fn(),
  },
}));

const sampleUnit: ProductUnit = {
  id: "unit-1",
  tenantId: "t1",
  productId: "prod-u1",
  code: "SERIE-001",
  status: "AVAILABLE",
  unitPriceAmount: "150.00",
  currency: "USD",
  createdAt: "2026-12-10T10:00:00.000Z",
  updatedAt: "2026-12-10T10:00:00.000Z",
};

describe("ProductUnitsPanel", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(productUnitsService.list).mockResolvedValue({
      items: [sampleUnit],
      page: 1,
      limit: 15,
      total: 1,
    });
  });

  it("lista unidades físicas, permite crear una nueva y cambiar su estado manual", async () => {
    vi.mocked(productUnitsService.create).mockResolvedValueOnce({
      ...sampleUnit,
      id: "unit-2",
      code: "SERIE-002",
      unitPriceAmount: "199.50",
    });
    vi.mocked(productUnitsService.transitionStatus).mockResolvedValueOnce({
      ...sampleUnit,
      status: "DAMAGED",
    });

    render(
      <ProductUnitsPanel productId="prod-u1" tenantId="t1" canWrite={true} />,
    );

    expect(await screen.findByText("SERIE-001")).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText("Código / Serie único"), {
      target: { value: "SERIE-002" },
    });
    fireEvent.change(screen.getByLabelText("Precio unitario"), {
      target: { value: "199.50" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Agregar" }));

    await waitFor(() => {
      expect(productUnitsService.create).toHaveBeenCalledWith("prod-u1", {
        tenantId: "t1",
        code: "SERIE-002",
        unitPriceAmount: "199.50",
        currency: "USD",
      });
    });

    expect(await screen.findByText("SERIE-002")).toBeInTheDocument();

    fireEvent.change(
      screen.getByLabelText("Cambiar estado de unidad SERIE-001"),
      { target: { value: "DAMAGED" } },
    );

    await waitFor(() => {
      expect(productUnitsService.transitionStatus).toHaveBeenCalledWith(
        "prod-u1",
        "unit-1",
        { tenantId: "t1", status: "DAMAGED" },
      );
    });
  });
});
