import { act, renderHook, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { useProductList } from "@/hooks/catalog/use-product-list";
import { productsService } from "@/services/products.service";
import type { Product } from "@/types/api";

vi.mock("@/services/products.service", () => ({
  productsService: {
    list: vi.fn(),
  },
}));

const sampleProduct: Product = {
  id: "p1",
  tenantId: "t1",
  name: "Camisa Azul",
  slug: "camisa-azul",
  description: "Algodón orgánico",
  kind: "STOCK",
  images: [],
  inventory: { stock: 5, unitPriceAmount: "25.00", currency: "USD" },
  pricing: null,
  isActive: true,
  createdAt: "2026-01-01T00:00:00Z",
  updatedAt: "2026-01-01T00:00:00Z",
};

describe("useProductList", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("carga productos paginados y navega entre páginas", async () => {
    vi.mocked(productsService.list)
      .mockResolvedValueOnce({
        items: [sampleProduct],
        page: 1,
        limit: 1,
        total: 2,
      })
      .mockResolvedValueOnce({
        items: [{ ...sampleProduct, id: "p2", name: "Camisa Blanca" }],
        page: 2,
        limit: 1,
        total: 2,
      });

    const { result } = renderHook(() => useProductList(1));

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.items).toHaveLength(1);
    expect(result.current.totalPages).toBe(2);
    expect(result.current.page).toBe(1);

    act(() => {
      result.current.goToNextPage();
    });

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.page).toBe(2);
    expect(result.current.items[0].name).toBe("Camisa Blanca");
  });

  it("filtra por búsqueda y estado crítico y selecciona filas", async () => {
    vi.mocked(productsService.list).mockResolvedValueOnce({
      items: [
        sampleProduct,
        {
          ...sampleProduct,
          id: "p2",
          name: "Chaqueta Técnica",
          slug: "chaqueta-tecnica",
          inventory: { stock: 50, unitPriceAmount: "120.00", currency: "USD" },
        },
      ],
      page: 1,
      limit: 12,
      total: 2,
    });

    const { result } = renderHook(() => useProductList(12));

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.stats.lowStockCount).toBe(1);
    expect(result.current.stats.optimalCount).toBe(1);

    act(() => {
      result.current.filterCriticalStock();
    });
    expect(result.current.filteredItems).toHaveLength(1);
    expect(result.current.filteredItems[0].id).toBe("p1");

    act(() => {
      result.current.toggleSelectAll();
    });
    expect(result.current.selectedIds).toEqual(["p1"]);
    expect(result.current.allSelected).toBe(true);

    act(() => {
      result.current.resetFilters();
    });
    expect(result.current.filteredItems).toHaveLength(2);
  });

  it("expone error cuando falla la consulta", async () => {
    vi.mocked(productsService.list).mockRejectedValueOnce(new Error("fail"));

    const { result } = renderHook(() => useProductList(12));

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.error).toBe(
      "No se pudo cargar la lista de productos.",
    );
  });
});
