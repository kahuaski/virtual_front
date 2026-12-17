import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { CategoriesWorkspace } from "@/components/organisms/categories/categories-workspace";
import { useAuth } from "@/hooks/auth/use-auth";
import { categoriesService } from "@/services/categories.service";
import type { Category } from "@/types/api";

vi.mock("@/hooks/auth/use-auth", () => ({
  useAuth: vi.fn(),
}));

vi.mock("@/services/categories.service", () => ({
  categoriesService: {
    list: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    remove: vi.fn(),
  },
}));

vi.mock("@/services/tenants.service", () => ({
  tenantsService: {
    list: vi.fn(),
  },
}));

const sampleCategory: Category = {
  id: "cat-1",
  tenantId: "t1",
  name: "Calzado",
  slug: "calzado",
  description: "Zapatillas y botas",
  attributeSchema: {
    fields: [
      {
        key: "talla",
        label: "Talla",
        type: "select",
        isVariantAxis: true,
        options: ["38", "39", "40"],
      },
    ],
  },
  isActive: true,
  createdAt: "2026-12-14T10:00:00.000Z",
  updatedAt: "2026-12-14T10:00:00.000Z",
};

describe("CategoriesWorkspace", () => {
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
        permissions: ["catalog:read", "catalog:write"],
      },
      permissions: ["catalog:read", "catalog:write"],
      signIn: vi.fn(),
      signOut: vi.fn(),
      refreshSession: vi.fn(),
      hasPermission: vi.fn(() => true),
    });

    vi.mocked(categoriesService.list).mockResolvedValue({
      items: [sampleCategory],
    });
    vi.mocked(categoriesService.create).mockResolvedValue({
      ...sampleCategory,
      id: "cat-2",
      name: "Ropa deportiva",
      slug: "ropa-deportiva",
    });
  });

  it("lista categorías y permite crear una nueva aplicando una plantilla de atributos", async () => {
    const user = userEvent.setup();
    render(<CategoriesWorkspace />);

    expect(await screen.findByText("Calzado")).toBeInTheDocument();
    expect(screen.getByText(/Talla · Variante/i)).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /Nueva categoría/i }));
    await user.type(
      screen.getByLabelText("Nombre de la categoría"),
      "Ropa deportiva",
    );
    await user.click(screen.getByRole("button", { name: /Ropa y calzado/i }));

    await user.click(screen.getByRole("button", { name: /Crear categoría/i }));

    await waitFor(() => {
      expect(categoriesService.create).toHaveBeenCalledWith(
        expect.objectContaining({
          name: "Ropa deportiva",
          isActive: true,
          attributeSchema: {
            fields: expect.arrayContaining([
              expect.objectContaining({ key: "color", isVariantAxis: true }),
              expect.objectContaining({ key: "talla", isVariantAxis: true }),
            ]),
          },
        }),
      );
    });
  });
});
