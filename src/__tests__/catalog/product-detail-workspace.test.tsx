import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ProductDetailWorkspace } from "@/components/organisms/catalog/product-detail-workspace";
import { useAuth } from "@/hooks/auth/use-auth";
import { categoriesService } from "@/services/categories.service";
import { offersService } from "@/services/offers.service";
import { productVariantsService } from "@/services/product-variants.service";
import { productsService } from "@/services/products.service";
import { createProduct } from "@/test/factories";
import type { ProductOffer } from "@/types/api";

vi.mock("@/hooks/auth/use-auth", () => ({
  useAuth: vi.fn(),
}));

vi.mock("@/services/products.service", () => ({
  productsService: {
    getById: vi.fn(),
    update: vi.fn(),
  },
}));

vi.mock("@/services/categories.service", () => ({
  categoriesService: {
    list: vi.fn(),
  },
}));

vi.mock("@/services/product-variants.service", () => ({
  productVariantsService: {
    list: vi.fn(),
    create: vi.fn(),
    bulkCreate: vi.fn(),
    update: vi.fn(),
    remove: vi.fn(),
  },
}));

vi.mock("@/services/offers.service", () => ({
  offersService: {
    list: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    remove: vi.fn(),
    activate: vi.fn(),
    deactivate: vi.fn(),
  },
}));

function createOfferFixture(
  overrides: Partial<ProductOffer> = {},
): ProductOffer {
  return {
    id: "offer-1",
    tenantId: "tenant-1",
    productId: "prod-1",
    name: "Promo Manual",
    type: "PERCENTAGE",
    value: "20.00",
    currency: null,
    activationMode: "MANUAL",
    status: "PAUSED",
    effectiveStatus: "PAUSED",
    maxUnits: 30,
    soldUnits: 5,
    remainingUnits: 25,
    minQuantity: 2,
    badgeText: "PROMO VIP",
    timezone: "America/Guayaquil",
    startsAt: null,
    endsAt: null,
    activatedAt: null,
    deactivatedAt: "2026-12-20T10:00:00.000Z",
    createdAt: "2026-12-20T10:00:00.000Z",
    updatedAt: "2026-12-20T10:00:00.000Z",
    ...overrides,
  };
}

describe("ProductDetailWorkspace", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(useAuth).mockReturnValue({
      status: "authenticated",
      user: {
        id: "u1",
        email: "admin@empresa.com",
        role: "TENANT_ADMIN",
        tenantId: "tenant-1",
        createdAt: "",
        updatedAt: "",
        permissions: ["catalog:read", "catalog:write"],
      },
      permissions: ["catalog:read", "catalog:write"],
      signIn: vi.fn(),
      signOut: vi.fn(),
      refreshSession: vi.fn(),
      hasPermission: vi.fn(() => true),
    });

    vi.mocked(productsService.getById).mockResolvedValue(
      createProduct({
        id: "prod-1",
        name: "Camiseta Básica",
        slug: "camiseta-basica",
        weightGrams: 220,
        inventory: {
          stock: 10,
          unitPriceAmount: "19.90",
          currency: "USD",
        },
        variantOptions: [
          {
            name: "Color",
            type: "color",
            values: [{ label: "Negro", value: "#111111" }],
          },
          {
            name: "Talla",
            type: "size",
            values: [{ label: "S" }, { label: "M" }],
          },
        ],
      }),
    );
    vi.mocked(categoriesService.list).mockResolvedValue({ items: [] });
    vi.mocked(productVariantsService.list).mockResolvedValue({ items: [] });
    vi.mocked(offersService.list).mockResolvedValue({
      items: [],
      page: 1,
      limit: 50,
      total: 0,
    });
    vi.mocked(productVariantsService.bulkCreate).mockResolvedValue({
      items: [
        {
          id: "var-1",
          productId: "prod-1",
          sku: "CAMISE-NEGRO-S",
          title: "Negro / S",
          options: { Color: "Negro", Talla: "S" },
          unitPriceAmount: "19.90",
          currency: "USD",
          stock: 0,
          minStock: 0,
          weightGrams: 220,
          imageId: null,
          imageUrl: null,
          isActive: true,
          createdAt: "",
          updatedAt: "",
        },
        {
          id: "var-2",
          productId: "prod-1",
          sku: "CAMISE-NEGRO-M",
          title: "Negro / M",
          options: { Color: "Negro", Talla: "M" },
          unitPriceAmount: "19.90",
          currency: "USD",
          stock: 0,
          minStock: 0,
          weightGrams: 220,
          imageId: null,
          imageUrl: null,
          isActive: true,
          createdAt: "",
          updatedAt: "",
        },
      ],
    });
  });

  it("permite generar la matriz de variantes en lote desde los ejes del producto", async () => {
    const user = userEvent.setup();
    render(<ProductDetailWorkspace productId="prod-1" />);

    expect(await screen.findByText("Camiseta Básica")).toBeInTheDocument();

    await user.click(screen.getByRole("tab", { name: /Variantes/i }));
    await user.click(
      screen.getByRole("button", { name: /Generar matriz en lote/i }),
    );

    expect(await screen.findByText("Negro / S")).toBeInTheDocument();
    expect(screen.getByText("Negro / M")).toBeInTheDocument();

    await user.click(
      screen.getByRole("button", { name: /Crear 2 variantes/i }),
    );

    await waitFor(() => {
      expect(productVariantsService.bulkCreate).toHaveBeenCalledWith(
        "prod-1",
        expect.objectContaining({
          items: expect.arrayContaining([
            expect.objectContaining({
              options: { Color: "Negro", Talla: "S" },
              unitPriceAmount: "19.90",
            }),
            expect.objectContaining({
              options: { Color: "Negro", Talla: "M" },
              unitPriceAmount: "19.90",
            }),
          ]),
        }),
      );
    });
  });

  it("permite crear, activar, pausar y cancelar ofertas del producto desde la pestaña de ofertas", async () => {
    const user = userEvent.setup();
    const pausedManualOffer = createOfferFixture();
    const activeManualOffer = createOfferFixture({
      status: "ACTIVE",
      effectiveStatus: "ACTIVE",
    });
    const createdDirectOffer = createOfferFixture({
      id: "offer-2",
      name: "Flash 15%",
      type: "PERCENTAGE",
      value: "15.00",
      activationMode: "DIRECT",
      status: "ACTIVE",
      effectiveStatus: "ACTIVE",
      maxUnits: 10,
      soldUnits: 0,
      remainingUnits: 10,
      minQuantity: 1,
      badgeText: "FLASH",
    });

    vi.mocked(offersService.list).mockResolvedValue({
      items: [pausedManualOffer],
      page: 1,
      limit: 50,
      total: 1,
    });
    vi.mocked(offersService.create).mockResolvedValue(createdDirectOffer);
    vi.mocked(offersService.activate).mockResolvedValue(activeManualOffer);
    vi.mocked(offersService.deactivate).mockResolvedValue(pausedManualOffer);
    vi.mocked(offersService.remove).mockResolvedValue(undefined);

    render(<ProductDetailWorkspace productId="prod-1" initialTab="offers" />);

    expect(await screen.findByText("Promo Manual")).toBeInTheDocument();
    expect(screen.getByText("PROMO VIP")).toBeInTheDocument();
    expect(screen.getByText("20% OFF")).toBeInTheDocument();
    expect(screen.getByText("5/30 u. (rest. 25)")).toBeInTheDocument();

    // Activar oferta manual pausada
    await user.click(screen.getByRole("button", { name: /^Activar$/i }));
    await waitFor(() => {
      expect(offersService.activate).toHaveBeenCalledWith(
        "prod-1",
        "offer-1",
        undefined,
      );
    });

    // Pausar oferta manual activa
    await user.click(await screen.findByRole("button", { name: /^Pausar$/i }));
    await waitFor(() => {
      expect(offersService.deactivate).toHaveBeenCalledWith(
        "prod-1",
        "offer-1",
        undefined,
      );
    });

    // Crear nueva oferta directa con porcentaje y vista previa
    await user.click(screen.getByRole("button", { name: /Nueva oferta/i }));
    await user.type(screen.getByLabelText(/Nombre de la oferta/i), "Flash 15%");
    await user.type(screen.getByLabelText(/Porcentaje/i), "15");
    await user.type(screen.getByLabelText(/Cupo máximo/i), "10");
    await user.type(screen.getByLabelText(/Etiqueta promocional/i), "FLASH");

    // Vista previa del precio unitario (19.90 - 15% = 16.91)
    expect(screen.getByText("16.91 USD")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /^Crear oferta$/i }));
    await waitFor(() => {
      expect(offersService.create).toHaveBeenCalledWith(
        "prod-1",
        expect.objectContaining({
          name: "Flash 15%",
          type: "PERCENTAGE",
          value: "15.00",
          currency: null,
          activationMode: "DIRECT",
          maxUnits: 10,
          minQuantity: 1,
          badgeText: "FLASH",
        }),
      );
    });

    // Cancelar oferta con confirmación inline
    await user.click(
      screen.getByRole("button", { name: /Cancelar oferta Flash 15%/i }),
    );
    await user.click(
      screen.getByRole("button", { name: /Confirmar cancelar/i }),
    );
    await waitFor(() => {
      expect(offersService.remove).toHaveBeenCalledWith(
        "prod-1",
        "offer-2",
        undefined,
      );
    });
  });
});
