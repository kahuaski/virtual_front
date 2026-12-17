import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { IntegrationsWorkspace } from "@/components/organisms/integrations/integrations-workspace";
import { useAuth } from "@/hooks/auth/use-auth";
import { integrationsService } from "@/services/integrations.service";
import { productsService } from "@/services/products.service";

vi.mock("@/hooks/auth/use-auth", () => ({
  useAuth: vi.fn(),
}));

vi.mock("@/services/products.service", () => ({
  productsService: {
    bulkUpsert: vi.fn(),
  },
}));

vi.mock("@/services/integrations.service", () => ({
  integrationsService: {
    listCatalogSources: vi.fn(),
    createCatalogSource: vi.fn(),
    updateCatalogSource: vi.fn(),
    removeCatalogSource: vi.fn(),
    runCatalogSync: vi.fn(),
    listApiKeys: vi.fn(),
    createApiKey: vi.fn(),
    revokeApiKey: vi.fn(),
  },
}));

vi.mock("@/services/tenants.service", () => ({
  tenantsService: {
    list: vi.fn(),
  },
}));

describe("IntegrationsWorkspace", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(useAuth).mockReturnValue({
      status: "authenticated",
      user: {
        id: "u1",
        email: "admin@empresa.com",
        role: "TENANT_ADMIN",
        tenantId: "t1",
        createdAt: "",
        updatedAt: "",
        permissions: ["catalog:read", "catalog:write", "settings:read"],
      },
      permissions: ["catalog:read", "catalog:write", "settings:read"],
      signIn: vi.fn(),
      signOut: vi.fn(),
      refreshSession: vi.fn(),
      hasPermission: vi.fn(() => true),
    });

    vi.mocked(integrationsService.listCatalogSources).mockResolvedValue({
      items: [],
    });
    vi.mocked(integrationsService.listApiKeys).mockResolvedValue({
      items: [],
    });
    vi.mocked(productsService.bulkUpsert).mockResolvedValue({
      dryRun: true,
      total: 2,
      created: 2,
      updated: 0,
      failed: 0,
      results: [
        {
          index: 0,
          identifier: "SKU-CAM-001",
          action: "WOULD_CREATE",
          slug: "camiseta-algodon-premium",
        },
        {
          index: 1,
          identifier: "SKU-GOR-002",
          action: "WOULD_CREATE",
          slug: "gorra-urbana-clasica",
        },
      ],
    });
    vi.mocked(integrationsService.createApiKey).mockResolvedValue({
      apiKey: {
        id: "key-1",
        tenantId: "t1",
        name: "Conector Odoo",
        keyPrefix: "tvfl_live_12345678",
        scopes: ["catalog:read", "catalog:write"],
        isActive: true,
        lastUsedAt: null,
        expiresAt: null,
        revokedAt: null,
        createdAt: "2026-12-17T10:00:00.000Z",
      },
      plainKey: "tvfl_live_1234567890abcdef1234567890abcdef",
    });
  });

  it("permite simular carga masiva CSV, generar una API Key y ver feeds de Meta", async () => {
    const user = userEvent.setup();
    render(<IntegrationsWorkspace />);

    // Tab 1: Carga masiva CSV
    await user.click(
      screen.getByRole("button", { name: /Cargar ejemplo CSV/i }),
    );
    expect(
      await screen.findByText("Camiseta Algodón Premium"),
    ).toBeInTheDocument();

    await user.click(
      screen.getByRole("button", { name: /Simular \(Dry Run\)/i }),
    );

    await waitFor(() => {
      expect(productsService.bulkUpsert).toHaveBeenCalledWith(
        expect.objectContaining({
          dryRun: true,
          autoCreateCategories: true,
          items: expect.arrayContaining([
            expect.objectContaining({ externalId: "SKU-CAM-001" }),
          ]),
        }),
      );
    });

    expect(
      await screen.findByText("Resultado de la simulación (Dry Run)"),
    ).toBeInTheDocument();

    // Tab 3: API Keys
    await user.click(screen.getByRole("tab", { name: /API Keys y Push ERP/i }));
    await user.type(screen.getByLabelText("Nombre / Sistema"), "Conector Odoo");
    await user.click(screen.getByRole("button", { name: /Generar API Key/i }));

    await waitFor(() => {
      expect(integrationsService.createApiKey).toHaveBeenCalledWith(
        expect.objectContaining({
          name: "Conector Odoo",
          scopes: ["catalog:read", "catalog:write"],
        }),
      );
    });

    expect(
      await screen.findByDisplayValue(
        "tvfl_live_1234567890abcdef1234567890abcdef",
      ),
    ).toBeInTheDocument();

    // Tab 4: Feeds públicos Meta / WhatsApp
    await user.click(
      screen.getByRole("tab", { name: /Feeds Meta \/ WhatsApp/i }),
    );
    const metaInput =
      screen.getByLabelText<HTMLInputElement>("URL Feed CSV Meta");
    expect(metaInput.value).toContain("/storefront/feeds/meta.csv");
    expect(metaInput.value).toContain("tenantId=t1");
  });
});
