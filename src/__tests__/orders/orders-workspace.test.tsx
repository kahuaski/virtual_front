import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { OrdersWorkspace } from "@/components/organisms/orders/orders-workspace";
import { useAuth } from "@/hooks/auth/use-auth";
import { ApiError } from "@/lib/http/api-error";
import { ordersService } from "@/services/orders.service";
import { saleNotesService } from "@/services/sale-notes.service";
import { shippingService } from "@/services/shipping.service";
import { createAuthValue } from "@/test/factories";
import type { Order, OrderShipment } from "@/types/api";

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
    resendEmail: vi.fn(),
  },
}));
vi.mock("@/services/shipping.service", () => ({
  shippingService: {
    getOrderShipment: vi.fn(),
    createOrderShipment: vi.fn(),
    syncOrderShipment: vi.fn(),
    getOrderTracking: vi.fn(),
    downloadOrderLabel: vi.fn(),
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
  shippingAmount: "5.50",
  shippingCarrierCode: "servientrega",
  shippingCarrierName: "Servientrega",
  shippingInsured: true,
  shippingIsCod: false,
  total: "95.50",
  customerId: null,
  customer: {
    name: "Carlos Ruiz",
    taxId: "0999999999",
    email: "carlos@example.com",
    phone: "+593999999999",
    address: "Av. Principal 123",
    city: "Quito",
    cityGeoId: 1701,
    reference: "Frente al parque",
  },
  createdAt: "2026-01-10T12:00:00.000Z",
  updatedAt: "2026-01-10T12:00:00.000Z",
  items: [
    {
      id: "item-1",
      productId: "prod-1",
      productName: "Camiseta Oversize",
      productUnitId: null,
      unitCode: null,
      productVariantId: "var-1",
      variantTitle: "Negro / M",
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

const jetbyShipmentFixture: OrderShipment = {
  id: "ship-1",
  tenantId: "tenant-1",
  orderId: "ord-1",
  provider: "JETBY",
  jetbyPedidoId: 101,
  jetbyGuiaId: 202,
  guiaNumero: "JB-998877",
  codigoInterno: "ORD-0001",
  carrierCode: "servientrega",
  carrierName: "Servientrega",
  destinoGeoId: 1701,
  destinoNombre: "Carlos Ruiz",
  destinoDireccion: "Av. Principal 123",
  destinoTelefono: "+593999999999",
  destinoIdentificacion: "0999999999",
  pesoKg: "0.80",
  valorDeclarado: "90.00",
  conRecaudo: false,
  valorCobrar: "0.00",
  valorFlete: "5.50",
  tipoEntrega: "domicilio",
  status: "IN_TRANSIT",
  trackingUrl: null,
  avisos: [],
  lastEventDescription: "En ruta hacia centro de distribución",
  lastEventAt: "2026-01-11T10:00:00.000Z",
  deliveredAt: null,
  createdAt: "2026-01-10T14:00:00.000Z",
  updatedAt: "2026-01-11T10:00:00.000Z",
};

describe("OrdersWorkspace", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(useAuth).mockReturnValue(
      createAuthValue({
        permissions: [
          "sales:read",
          "sales:write",
          "catalog:read",
          "catalog:write",
        ],
      }),
    );
    vi.mocked(ordersService.list).mockResolvedValue({
      items: [pendingOrder],
      page: 1,
      limit: 10,
      total: 1,
    });
    vi.mocked(shippingService.getOrderShipment).mockRejectedValue(
      new ApiError({ status: 404, message: "Sin envío" }),
    );
  });

  it("permite abrir el detalle de una orden con nombre de producto, ciudad, referencia y envío, y pasar de PENDING a PAID", async () => {
    vi.mocked(ordersService.transitionStatus).mockResolvedValueOnce({
      ...pendingOrder,
      status: "PAID",
    });

    render(<OrdersWorkspace />);

    expect(await screen.findByText("ORD-0001")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Gestionar" }));
    expect(await screen.findByText("Av. Principal 123")).toBeInTheDocument();
    expect(screen.getByText("Quito")).toBeInTheDocument();
    expect(screen.getByText("Frente al parque")).toBeInTheDocument();
    expect(screen.getByText("Camiseta Oversize")).toBeInTheDocument();
    expect(screen.getByText(/Variante: Negro \/ M/i)).toBeInTheDocument();
    expect(screen.getByText("5.50 USD")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Marcar pagada" }));

    await waitFor(() => {
      expect(ordersService.transitionStatus).toHaveBeenCalledWith("ord-1", {
        status: "PAID",
        tenantId: undefined,
      });
    });
  });

  it("permite generar guía Jetby, consultar rastreo, emitir nota de venta PDF y reenviarla por correo cuando la orden está COMPLETED", async () => {
    vi.mocked(ordersService.list).mockResolvedValueOnce({
      items: [
        {
          ...pendingOrder,
          status: "COMPLETED",
          shippingIsCod: true,
          shippingInsured: false,
        },
      ],
      page: 1,
      limit: 10,
      total: 1,
    });
    vi.mocked(shippingService.createOrderShipment).mockResolvedValueOnce(
      jetbyShipmentFixture,
    );
    vi.mocked(shippingService.getOrderTracking).mockResolvedValueOnce({
      guia: "JB-998877",
      transportadora: "Servientrega",
      estadoExterno: "En tránsito",
      fechaActualizacion: "2026-01-11T10:00:00.000Z",
      timeline: [
        {
          estado: "Despachado",
          descripcion: "Paquete recibido en bodega",
          ubicacion: "Quito",
          fecha: "2026-01-11 09:00",
        },
      ],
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
    vi.mocked(saleNotesService.resendEmail).mockResolvedValueOnce({
      sent: true,
      to: "alterno@example.com",
      saleNoteNumber: "NV-0001",
    });

    render(<OrdersWorkspace />);
    expect(await screen.findByText("ORD-0001")).toBeInTheDocument();
    expect(screen.getByText("COD")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Gestionar" }));
    expect(await screen.findByText("Contra entrega (COD)")).toBeInTheDocument();
    expect(screen.getByText("Sin seguro")).toBeInTheDocument();

    fireEvent.click(
      await screen.findByRole("button", { name: /Generar guía Jetby/i }),
    );
    await waitFor(() => {
      expect(shippingService.createOrderShipment).toHaveBeenCalledWith(
        "ord-1",
        {
          tenantId: undefined,
          carrierId: "servientrega",
          tipoEntrega: "domicilio",
          conRecaudo: true,
        },
      );
    });

    expect(await screen.findByText("JB-998877")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /Ver rastreo/i }));
    expect(await screen.findByText("Despachado")).toBeInTheDocument();

    fireEvent.click(
      await screen.findByRole("button", {
        name: /emitir \/ consultar nota de venta pdf/i,
      }),
    );

    expect(
      await screen.findByRole("link", { name: /abrir nota nv-0001/i }),
    ).toHaveAttribute("href", "https://r2.llmatiba.com/sale-notes/nv-0001.pdf");
    expect(
      screen.getByRole("link", { name: /enviar por whatsapp/i }),
    ).toHaveAttribute(
      "href",
      expect.stringContaining("https://wa.me/593999999999?text="),
    );
    expect(
      screen.getByText(/Envío automático por correo \(Resend\) activo/i),
    ).toBeInTheDocument();

    fireEvent.change(
      screen.getByLabelText(/Reenviar nota por correo/i),
      { target: { value: "alterno@example.com" } },
    );
    fireEvent.click(screen.getByRole("button", { name: /Reenviar correo/i }));

    await waitFor(() => {
      expect(saleNotesService.resendEmail).toHaveBeenCalledWith("sn-1", {
        tenantId: undefined,
        email: "alterno@example.com",
      });
    });
  });
});
