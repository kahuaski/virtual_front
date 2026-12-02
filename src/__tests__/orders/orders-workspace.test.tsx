import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { OrdersWorkspace } from "@/components/organisms/orders/orders-workspace";
import { useAuth } from "@/hooks/auth/use-auth";
import { ordersService } from "@/services/orders.service";
import { saleNotesService } from "@/services/sale-notes.service";
import { createAuthValue } from "@/test/factories";
import type { Order } from "@/types/api";

vi.mock("@/hooks/auth/use-auth", () => ({ useAuth: vi.fn() }));
vi.mock("@/services/orders.service", () => ({
  ordersService: {
    list: vi.fn(),
    transitionStatus: vi.fn(),
  },
}));
vi.mock("@/services/sale-notes.service", () => ({
  saleNotesService: {
    issueForOrder: vi.fn(),
  },
}));
vi.mock("@/services/tenants.service", () => ({
  tenantsService: { list: vi.fn() },
}));

const pendingOrder: Order = {
  id: "ord-1",
  number: "ORD-0001",
  status: "PENDING",
  currency: "USD",
  subtotal: "100.00",
  discountAmount: "10.00",
  total: "90.00",
  customerId: null,
  customer: {
    name: "Carlos Ruiz",
    taxId: "0999999999",
    email: "carlos@example.com",
    phone: "+593999999999",
    address: "Av. Principal 123",
  },
  createdAt: "2026-01-10T12:00:00.000Z",
  updatedAt: "2026-01-10T12:00:00.000Z",
  items: [
    {
      id: "item-1",
      productId: "prod-1",
      productUnitId: null,
      quantity: 2,
      unitPrice: "50.00",
      offerId: null,
      discountType: "FIXED_AMOUNT",
      discountValue: "10.00",
      discountAmount: "10.00",
      createdAt: "2026-01-10T12:00:00.000Z",
    },
  ],
};

describe("OrdersWorkspace", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(useAuth).mockReturnValue(
      createAuthValue({
        permissions: ["sales:read", "sales:write"],
      }),
    );
    vi.mocked(ordersService.list).mockResolvedValue({
      items: [pendingOrder],
      page: 1,
      limit: 10,
      total: 1,
    });
  });

  it("permite abrir el detalle de una orden y pasar de PENDING a PAID", async () => {
    vi.mocked(ordersService.transitionStatus).mockResolvedValueOnce({
      ...pendingOrder,
      status: "PAID",
    });

    render(<OrdersWorkspace />);

    expect(await screen.findByText("ORD-0001")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Gestionar" }));
    expect(await screen.findByText("Av. Principal 123")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Marcar pagada" }));

    await waitFor(() => {
      expect(ordersService.transitionStatus).toHaveBeenCalledWith("ord-1", {
        status: "PAID",
        tenantId: undefined,
      });
    });
  });

  it("permite emitir nota de venta PDF cuando la orden está COMPLETED", async () => {
    vi.mocked(ordersService.list).mockResolvedValueOnce({
      items: [{ ...pendingOrder, status: "COMPLETED" }],
      page: 1,
      limit: 10,
      total: 1,
    });
    vi.mocked(saleNotesService.issueForOrder).mockResolvedValueOnce({
      id: "sn-1",
      tenantId: "tenant-1",
      number: "NV-0001",
      orderId: "ord-1",
      customer: pendingOrder.customer,
      pdfKey: "sale-notes/nv-0001.pdf",
      pdfUrl: "https://r2.llmatiba.com/sale-notes/nv-0001.pdf",
      issuedAt: "2026-01-10T13:00:00.000Z",
      createdAt: "2026-01-10T13:00:00.000Z",
    });

    render(<OrdersWorkspace />);
    expect(await screen.findByText("ORD-0001")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Gestionar" }));
    fireEvent.click(
      await screen.findByRole("button", {
        name: /emitir \/ consultar nota de venta pdf/i,
      }),
    );

    expect(
      await screen.findByRole("link", { name: /abrir nota nv-0001/i }),
    ).toHaveAttribute("href", "https://r2.llmatiba.com/sale-notes/nv-0001.pdf");
  });
});
