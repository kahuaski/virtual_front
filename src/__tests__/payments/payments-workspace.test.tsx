import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { PaymentsWorkspace } from "@/components/organisms/payments/payments-workspace";
import { useAuth } from "@/hooks/auth/use-auth";
import { FALLBACK_ECUADOR_BANKS } from "@/lib/payments/ecuador-banks";
import { paymentsService } from "@/services/payments.service";
import { productImagesService } from "@/services/product-images.service";
import { tenantsService } from "@/services/tenants.service";
import type { PaymentEvidence } from "@/types/api";

vi.mock("@/hooks/auth/use-auth", () => ({
  useAuth: vi.fn(),
}));

vi.mock("@/services/payments.service", () => ({
  paymentsService: {
    listTransferEvidences: vi.fn(),
    recordTransferEvidence: vi.fn(),
    approveTransferEvidence: vi.fn(),
    rejectTransferEvidence: vi.fn(),
    listEcuadorBanks: vi.fn(),
  },
}));

vi.mock("@/services/product-images.service", () => ({
  productImagesService: {
    upload: vi.fn(),
  },
}));

vi.mock("@/services/tenants.service", () => ({
  tenantsService: {
    list: vi.fn(),
    getPaymentSettings: vi.fn(),
    updatePaymentSettings: vi.fn(),
  },
}));

const pendingEvidence: PaymentEvidence = {
  id: "ev-1",
  tenantId: "t1",
  paymentIntentId: "pi-100",
  provider: "CUSTOMER_PORTAL",
  providerMessageId: "msg-1",
  from: "cliente@correo.com",
  subject:
    "Transferencia Banco Pichincha | https://cdn.example.com/comprobante-trf.jpg",
  receivedAt: "2026-12-01T15:00:00.000Z",
  amountCents: 4990,
  amount: "49.90",
  currency: "USD",
  reference: "TRF-8812",
  status: "MATCHED",
  approvedByUserId: null,
  approvedAt: null,
  createdAt: "2026-12-01T15:00:00.000Z",
  updatedAt: "2026-12-01T15:00:00.000Z",
};

describe("PaymentsWorkspace", () => {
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
        permissions: ["sales:read", "sales:write", "settings:read"],
      },
      permissions: ["sales:read", "sales:write", "settings:read"],
      signIn: vi.fn(),
      signOut: vi.fn(),
      refreshSession: vi.fn(),
      hasPermission: vi.fn(() => true),
    });

    vi.mocked(paymentsService.listEcuadorBanks).mockResolvedValue({
      items: [...FALLBACK_ECUADOR_BANKS],
    });
    vi.mocked(paymentsService.listTransferEvidences).mockResolvedValue({
      items: [pendingEvidence],
      page: 1,
      limit: 15,
      total: 1,
    });
    vi.mocked(tenantsService.getPaymentSettings).mockResolvedValue({
      tenantId: "t1",
      whatsappNumber: "+593991234567",
      instructions: "Enviar comprobante al WhatsApp",
      bankAccounts: [
        {
          id: "acc_1",
          bankCode: "PICHINCHA",
          bankName: "Banco Pichincha",
          bankIconUrl: "/api/v0/storefront/banks/PICHINCHA/icon.svg",
          brandColor: "#FFDD00",
          accountType: "AHORROS",
          accountNumber: "2200123456",
          accountHolder: "Empresa Demo S.A.",
          taxId: "1790012345001",
          email: "pagos@empresa.com",
          qrImageUrl: null,
          instructions: null,
          isPrimary: true,
          isActive: true,
        },
      ],
      bankDetails: {},
    });
    vi.mocked(productImagesService.upload).mockResolvedValue({
      url: "https://cdn.example.com/qr-deuna.png",
      key: "qr-deuna.png",
      contentType: "image/png",
      size: 1024,
    });
  });

  it("permite aprobar una evidencia y gestionar múltiples cuentas bancarias con QR Deuna", async () => {
    const user = userEvent.setup();

    vi.mocked(paymentsService.approveTransferEvidence).mockResolvedValue({
      evidence: {
        ...pendingEvidence,
        status: "APPROVED",
        approvedAt: "2026-12-01T16:00:00.000Z",
      },
      intent: {
        id: "pi-100",
        tenantId: "t1",
        orderId: "ord-1",
        provider: "TRANSFER",
        clientTransactionId: "ctx-1",
        providerTransactionId: null,
        amountCents: 4990,
        amount: "49.90",
        currency: "USD",
        status: "APPROVED",
        responseUrl: null,
        whatsappLink: null,
        confirmedAt: "2026-12-01T16:00:00.000Z",
        expiresAt: null,
        createdAt: "",
        updatedAt: "",
      },
    });

    vi.mocked(tenantsService.updatePaymentSettings).mockResolvedValue({
      tenantId: "t1",
      whatsappNumber: "+593999999999",
      instructions: "Enviar comprobante al WhatsApp",
      bankAccounts: [
        {
          id: "acc_1",
          bankCode: "PICHINCHA",
          bankName: "Banco Pichincha",
          bankIconUrl: "/api/v0/storefront/banks/PICHINCHA/icon.svg",
          brandColor: "#FFDD00",
          accountType: "AHORROS",
          accountNumber: "2200123456",
          accountHolder: "Empresa Demo S.A.",
          taxId: "1790012345001",
          email: "pagos@empresa.com",
          qrImageUrl: null,
          instructions: null,
          isPrimary: true,
          isActive: true,
        },
        {
          id: "acc_deuna",
          bankName: "Deuna / Banco Pichincha",
          accountType: "DEUNA_QR",
          accountNumber: "0991234567",
          accountHolder: "Empresa Demo S.A.",
          taxId: null,
          email: null,
          qrImageUrl: "https://cdn.example.com/qr-deuna.png",
          instructions: null,
          isPrimary: false,
          isActive: true,
        },
      ],
      bankDetails: {},
    });

    render(<PaymentsWorkspace />);

    const evidenceButton = await screen.findByRole("button", {
      name: /Ref\. TRF-8812/i,
    });
    expect(screen.getByText("Comprobante")).toBeInTheDocument();
    await user.click(evidenceButton);
    expect(
      screen.getByAltText("Comprobante de transferencia TRF-8812"),
    ).toHaveAttribute("src", "https://cdn.example.com/comprobante-trf.jpg");
    await user.click(screen.getByRole("button", { name: "Ampliar" }));
    expect(
      screen.getByRole("dialog", { name: "Vista ampliada del comprobante" }),
    ).toBeInTheDocument();
    await user.click(
      screen.getByRole("button", { name: "Cerrar comprobante ampliado" }),
    );
    await user.click(
      screen.getByRole("button", {
        name: /Aprobar transferencia y marcar PAID/i,
      }),
    );

    await waitFor(() => {
      expect(paymentsService.approveTransferEvidence).toHaveBeenCalledWith(
        "ev-1",
        {
          tenantId: undefined,
          paymentIntentId: "pi-100",
          amount: "49.90",
          reference: "TRF-8812",
        },
      );
    });

    await user.click(
      screen.getByRole("tab", { name: /Cuentas bancarias y WhatsApp/i }),
    );
    const whatsappInput = await screen.findByLabelText("Número de WhatsApp");
    await user.clear(whatsappInput);
    await user.type(whatsappInput, "+593999999999");

    // Agregar una segunda cuenta tipo QR Deuna
    await user.click(screen.getByRole("button", { name: /Agregar QR Deuna/i }));

    const numberInputs = screen.getAllByPlaceholderText("0991234567");
    await user.type(numberInputs[0], "0991234567");
    const holderInputs = screen.getAllByLabelText("Titular de la cuenta");
    await user.type(holderInputs[1], "Empresa Demo S.A.");
    const qrUrlInputs = screen.getAllByPlaceholderText(
      "https://cdn.tudominio.com/qr-deuna.png",
    );
    await user.type(qrUrlInputs[1], "https://cdn.example.com/qr-deuna.png");

    await user.click(
      screen.getByRole("button", { name: /Guardar configuración de cobro/i }),
    );

    await waitFor(() => {
      expect(tenantsService.updatePaymentSettings).toHaveBeenCalledWith(
        expect.objectContaining({
          whatsappNumber: "+593999999999",
          bankAccounts: expect.arrayContaining([
            expect.objectContaining({
              id: "acc_1",
              bankCode: "PICHINCHA",
              bankName: "Banco Pichincha",
              isPrimary: true,
            }),
            expect.objectContaining({
              bankCode: "DEUNA",
              bankName: "Deuna!",
              accountType: "DEUNA_QR",
              accountNumber: "0991234567",
              qrImageUrl: "https://cdn.example.com/qr-deuna.png",
            }),
          ]),
        }),
      );
    });
  });
});
