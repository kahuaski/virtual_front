import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { TenantsWorkspace } from "@/components/organisms/tenants/tenants-workspace";
import { tenantsService } from "@/services/tenants.service";
import type { Tenant } from "@/types/api";

vi.mock("@/services/tenants.service", () => ({
  tenantsService: {
    list: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    remove: vi.fn(),
  },
}));

const sampleTenant: Tenant = {
  id: "tenant-1",
  name: "Market Arte",
  slug: "market-arte",
  whatsappNumber: "+593991234567",
  bankDetails: {},
  isActive: true,
  createdAt: "2026-12-01T12:00:00.000Z",
  updatedAt: "2026-12-01T12:00:00.000Z",
};

describe("TenantsWorkspace", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(tenantsService.list).mockResolvedValue({
      items: [sampleTenant],
      page: 1,
      limit: 15,
      total: 1,
    });
  });

  it("lista empresas, permite crear una nueva y exige confirmación antes de eliminar", async () => {
    vi.mocked(tenantsService.create).mockResolvedValueOnce({
      ...sampleTenant,
      id: "tenant-2",
      name: "Tienda Quito",
      slug: "tienda-quito",
      whatsappNumber: "+593987654321",
    });
    vi.mocked(tenantsService.remove).mockResolvedValueOnce(undefined);

    render(<TenantsWorkspace />);

    expect(await screen.findByText("Market Arte")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /Nueva empresa/i }));
    fireEvent.change(screen.getByLabelText("Nombre comercial"), {
      target: { value: "Tienda Quito" },
    });
    expect(screen.getByLabelText(/Slug único/i)).toHaveValue("tienda-quito");

    fireEvent.change(screen.getByLabelText("WhatsApp comercial"), {
      target: { value: "+593987654321" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Crear empresa" }));

    await waitFor(() => {
      expect(tenantsService.create).toHaveBeenCalledWith({
        name: "Tienda Quito",
        slug: "tienda-quito",
        whatsappNumber: "+593987654321",
        bankDetails: {},
        isActive: true,
      });
    });

    expect(await screen.findByText("Tienda Quito")).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole("button", { name: "Eliminar empresa Market Arte" }),
    );
    expect(
      screen.getByRole("dialog", { name: "¿Eliminar esta empresa?" }),
    ).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole("button", { name: "Sí, eliminar empresa" }),
    );
    await waitFor(() => {
      expect(tenantsService.remove).toHaveBeenCalledWith("tenant-1");
    });
  });
});
