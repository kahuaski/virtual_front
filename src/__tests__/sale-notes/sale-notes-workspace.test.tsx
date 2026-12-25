import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { SaleNotesWorkspace } from "@/components/organisms/sale-notes/sale-notes-workspace";
import { useAuth } from "@/hooks/auth/use-auth";
import { saleNotesService } from "@/services/sale-notes.service";
import { createAuthValue } from "@/test/factories";
import type { SaleNote } from "@/types/api";

vi.mock("@/hooks/auth/use-auth", () => ({ useAuth: vi.fn() }));
vi.mock("@/services/sale-notes.service", () => ({
  saleNotesService: {
    list: vi.fn(),
    resendEmail: vi.fn(),
  },
}));
vi.mock("@/services/tenants.service", () => ({
  tenantsService: { list: vi.fn() },
}));

const sampleNote: SaleNote = {
  id: "sn-1",
  tenantId: "t1",
  number: "NV-2026-0001",
  orderId: "ord-1",
  customer: {
    name: "Ana Torres",
    taxId: "1712345678",
    email: "ana@example.com",
    phone: "0991234567",
    address: "Av. Amazonas",
  },
  pdfKey: "sale-notes/nv-1.pdf",
  pdfUrl: "https://cdn.example.com/sale-notes/nv-1.pdf",
  issuedAt: "2026-12-20T15:00:00.000Z",
  createdAt: "2026-12-20T15:00:00.000Z",
};

describe("SaleNotesWorkspace", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(useAuth).mockReturnValue(
      createAuthValue({
        permissions: ["billing:read", "sales:write"],
      }),
    );
    vi.mocked(saleNotesService.list).mockResolvedValue({
      items: [sampleNote],
      page: 1,
      limit: 15,
      total: 1,
    });
  });

  it("muestra el historial de notas de venta, enlace PDF, WhatsApp y permite reenviar correo", async () => {
    vi.mocked(saleNotesService.resendEmail).mockResolvedValueOnce({
      sent: true,
      to: "ana@example.com",
      saleNoteNumber: "NV-2026-0001",
    });

    render(<SaleNotesWorkspace />);

    expect(await screen.findByText("NV-2026-0001")).toBeInTheDocument();
    expect(screen.getByText("Ana Torres")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Abrir PDF" })).toHaveAttribute(
      "href",
      "https://cdn.example.com/sale-notes/nv-1.pdf",
    );
    expect(screen.getByRole("link", { name: "WhatsApp" })).toHaveAttribute(
      "href",
      expect.stringContaining("https://wa.me/593991234567?text="),
    );

    fireEvent.click(screen.getByRole("button", { name: "Reenviar correo" }));

    await waitFor(() => {
      expect(saleNotesService.resendEmail).toHaveBeenCalledWith("sn-1", {
        tenantId: undefined,
      });
    });
  });
});
