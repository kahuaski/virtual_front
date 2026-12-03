import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ProductList } from "@/components/organisms/catalog/product-list";
import { ApiError } from "@/lib/http/api-error";
import { showGlobalError } from "@/lib/ui/alerts";
import { createProduct } from "@/test/factories";
import type { Paginated, Product } from "@/types/api";

const apiMock = vi.hoisted(() => ({ list: vi.fn() }));

vi.mock("@/services/products.service", () => ({
  productsService: { list: apiMock.list },
}));

vi.mock("@/lib/ui/alerts", () => ({
  showGlobalError: vi.fn(),
  reportUnexpectedError: vi.fn((error: unknown) => {
    if (!(error instanceof ApiError)) {
      showGlobalError(error);
    }
  }),
}));

const mockShowGlobalError = vi.mocked(showGlobalError);

function page(items: Product[] = [], total = items.length): Paginated<Product> {
  return { items, page: 1, limit: 12, total };
}

describe("ProductList", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    apiMock.list.mockReset();
  });

  it("muestra carga mientras consulta la API", () => {
    apiMock.list.mockImplementation(
      () => new Promise<Paginated<Product>>(() => undefined),
    );
    render(<ProductList />);

    expect(screen.getByText(/cargando productos/i)).toBeInTheDocument();
  });

  it("renderiza productos y cambia de página", async () => {
    apiMock.list.mockResolvedValue(
      page([createProduct({ name: "Aceite" })], 13),
    );
    render(<ProductList />);

    expect(await screen.findByText("Aceite")).toBeInTheDocument();
    expect(screen.getByText("Página 1 de 2")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /siguiente/i }));

    await waitFor(() => {
      expect(apiMock.list).toHaveBeenCalledTimes(2);
      expect(apiMock.list).toHaveBeenLastCalledWith(
        { page: 2, limit: 12 },
        expect.any(AbortSignal),
      );
    });
  });

  it("muestra estado vacío cuando no hay productos", async () => {
    apiMock.list.mockResolvedValue(page());
    render(<ProductList />);

    expect(
      await screen.findByText(/no hay productos disponibles/i),
    ).toBeInTheDocument();
  });

  it("muestra error local y alerta global para fallos no controlados", async () => {
    apiMock.list.mockRejectedValue(new Error("boom"));
    render(<ProductList />);

    expect(await screen.findByRole("alert")).toHaveTextContent(
      /no se pudo cargar la lista de productos/i,
    );
    expect(mockShowGlobalError).toHaveBeenCalledWith(expect.any(Error));
  });

  it("no duplica la alerta para errores ApiError", async () => {
    apiMock.list.mockRejectedValue(
      new ApiError({ status: 500, message: "falló la API" }),
    );
    render(<ProductList />);

    expect(await screen.findByRole("alert")).toHaveTextContent(
      /no se pudo cargar la lista de productos/i,
    );
    expect(mockShowGlobalError).not.toHaveBeenCalled();
  });
});
