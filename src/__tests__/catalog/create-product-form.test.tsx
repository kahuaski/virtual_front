import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { CreateProductForm } from "@/components/organisms/catalog/create-product-form";
import { useAuth } from "@/hooks/auth/use-auth";
import { productImagesService } from "@/services/product-images.service";
import { productsService } from "@/services/products.service";
import { tenantsService } from "@/services/tenants.service";
import { createAuthValue, createProduct, createUser } from "@/test/factories";

const pushMock = vi.fn();

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: pushMock }),
}));

vi.mock("@/hooks/auth/use-auth", () => ({
  useAuth: vi.fn(),
}));

vi.mock("@/services/product-images.service", () => ({
  productImagesService: { upload: vi.fn() },
}));

vi.mock("@/services/products.service", () => ({
  productsService: { create: vi.fn() },
}));

vi.mock("@/services/tenants.service", () => ({
  tenantsService: { list: vi.fn() },
}));

describe("CreateProductForm", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(useAuth).mockReturnValue(
      createAuthValue({
        user: createUser({ role: "TENANT_ADMIN", tenantId: "tenant-1" }),
        permissions: ["catalog:read", "catalog:write"],
      }),
    );
  });

  it("muestra errores de validación y no sube imágenes si el formulario está vacío", async () => {
    render(<CreateProductForm />);

    const fileInput = screen.getByLabelText(/imágenes del producto/i);
    const imageFile = new File(["img"], "zapatilla.webp", {
      type: "image/webp",
    });
    fireEvent.change(fileInput, { target: { files: [imageFile] } });

    expect(screen.getByText("Pendiente")).toBeInTheDocument();
    expect(productImagesService.upload).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole("button", { name: /crear producto/i }));

    expect(
      await screen.findByText("El nombre del producto es obligatorio"),
    ).toBeInTheDocument();
    expect(productImagesService.upload).not.toHaveBeenCalled();
    expect(productsService.create).not.toHaveBeenCalled();
  });

  it("sube automáticamente las imágenes antes de crear el producto y envía las URLs devueltas", async () => {
    const callOrder: string[] = [];

    vi.mocked(productImagesService.upload).mockImplementation(async () => {
      callOrder.push("upload");
      return {
        url: "https://r2.llmatiba.com/products/zapatilla.webp",
        key: "products/zapatilla.webp",
        contentType: "image/webp",
        size: 2048,
      };
    });
    vi.mocked(productsService.create).mockImplementation(async () => {
      callOrder.push("create");
      return createProduct({ name: "Zapatilla Pro" });
    });

    render(<CreateProductForm />);

    const fileInput = screen.getByLabelText(/imágenes del producto/i);
    const imageFile = new File(["img"], "zapatilla.webp", {
      type: "image/webp",
    });

    fireEvent.change(fileInput, { target: { files: [imageFile] } });

    expect(screen.getByText("Pendiente")).toBeInTheDocument();
    expect(productImagesService.upload).not.toHaveBeenCalled();

    fireEvent.change(screen.getByLabelText("Nombre del producto"), {
      target: { value: "Zapatilla Pro" },
    });
    fireEvent.change(screen.getByLabelText("Descripción"), {
      target: { value: "Calzado ligero y resistente." },
    });
    fireEvent.change(screen.getByLabelText("Precio unitario"), {
      target: { value: "89.90" },
    });
    fireEvent.change(screen.getByLabelText("Stock inicial"), {
      target: { value: "12" },
    });

    fireEvent.click(screen.getByRole("button", { name: /crear producto/i }));

    await waitFor(() => {
      expect(callOrder).toEqual(["upload", "create"]);
      expect(productsService.create).toHaveBeenCalledWith({
        name: "Zapatilla Pro",
        description: "Calzado ligero y resistente.",
        kind: "STOCK",
        isActive: true,
        inventory: {
          unitPriceAmount: "89.90",
          currency: "USD",
          stock: 12,
        },
        images: [
          {
            url: "https://r2.llmatiba.com/products/zapatilla.webp",
            altText: "zapatilla",
          },
        ],
      });
      expect(pushMock).toHaveBeenCalledWith("/catalog");
    });
  });

  it("no vuelve a subir imágenes ya cargadas si falla crear el producto y se reintenta", async () => {
    vi.mocked(productImagesService.upload).mockResolvedValueOnce({
      url: "https://r2.llmatiba.com/products/unica.webp",
      key: "products/unica.webp",
      contentType: "image/webp",
      size: 1024,
    });
    vi.mocked(productsService.create)
      .mockRejectedValueOnce(new Error("fallo temporal"))
      .mockResolvedValueOnce(createProduct({ name: "Gorra" }));

    render(<CreateProductForm />);

    const fileInput = screen.getByLabelText(/imágenes del producto/i);
    fireEvent.change(fileInput, {
      target: {
        files: [new File(["img"], "unica.webp", { type: "image/webp" })],
      },
    });

    fireEvent.change(screen.getByLabelText("Nombre del producto"), {
      target: { value: "Gorra" },
    });
    fireEvent.change(screen.getByLabelText("Descripción"), {
      target: { value: "Gorra deportiva" },
    });
    fireEvent.change(screen.getByLabelText("Precio unitario"), {
      target: { value: "20.00" },
    });

    fireEvent.click(screen.getByRole("button", { name: /crear producto/i }));

    await waitFor(() => {
      expect(productImagesService.upload).toHaveBeenCalledTimes(1);
      expect(screen.getByText("Subida")).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole("button", { name: /crear producto/i }));

    await waitFor(() => {
      expect(productImagesService.upload).toHaveBeenCalledTimes(1);
      expect(productsService.create).toHaveBeenCalledTimes(2);
      expect(pushMock).toHaveBeenCalledWith("/catalog");
    });
  });

  it("envía tenantId por query al subir imágenes cuando el usuario es SUPER_ADMIN", async () => {
    vi.mocked(useAuth).mockReturnValue(
      createAuthValue({
        user: createUser({ role: "SUPER_ADMIN", tenantId: null }),
        permissions: ["catalog:read", "catalog:write"],
      }),
    );
    vi.mocked(tenantsService.list).mockResolvedValueOnce({
      items: [
        {
          id: "tenant-77",
          name: "Moda Urbana",
          slug: "moda-urbana",
          whatsappNumber: "+593999999999",
          bankDetails: {},
          isActive: true,
          createdAt: "",
          updatedAt: "",
        },
      ],
      page: 1,
      limit: 100,
      total: 1,
    });
    vi.mocked(productImagesService.upload).mockResolvedValueOnce({
      url: "https://r2.llmatiba.com/tenant-77/camisa.webp",
      key: "tenant-77/camisa.webp",
      contentType: "image/webp",
      size: 512,
    });
    vi.mocked(productsService.create).mockResolvedValueOnce(
      createProduct({ name: "Camisa", tenantId: "tenant-77" }),
    );

    render(<CreateProductForm />);

    const tenantSelect = await screen.findByLabelText("Empresa destino");
    await waitFor(() => {
      expect(screen.getByText(/Moda Urbana/)).toBeInTheDocument();
    });

    fireEvent.change(tenantSelect, { target: { value: "tenant-77" } });
    fireEvent.change(screen.getByLabelText(/imágenes del producto/i), {
      target: {
        files: [new File(["img"], "camisa.webp", { type: "image/webp" })],
      },
    });
    fireEvent.change(screen.getByLabelText("Nombre del producto"), {
      target: { value: "Camisa" },
    });
    fireEvent.change(screen.getByLabelText("Descripción"), {
      target: { value: "Camisa de lino" },
    });
    fireEvent.change(screen.getByLabelText("Precio unitario"), {
      target: { value: "35.00" },
    });

    fireEvent.click(screen.getByRole("button", { name: /crear producto/i }));

    await waitFor(() => {
      expect(productImagesService.upload).toHaveBeenCalledWith(
        expect.any(File),
        { tenantId: "tenant-77" },
      );
      expect(productsService.create).toHaveBeenCalledWith(
        expect.objectContaining({
          tenantId: "tenant-77",
          images: [
            {
              url: "https://r2.llmatiba.com/tenant-77/camisa.webp",
              altText: "camisa",
            },
          ],
        }),
      );
    });
  });
});
