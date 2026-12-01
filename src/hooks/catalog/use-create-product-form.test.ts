import { act, renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { useAuth } from "@/hooks/auth/use-auth";
import { useCreateProductForm } from "@/hooks/catalog/use-create-product-form";
import { productImagesService } from "@/services/product-images.service";
import { productsService } from "@/services/products.service";
import { tenantsService } from "@/services/tenants.service";
import { createAuthValue, createUser } from "@/test/factories";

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

describe("useCreateProductForm (subida automática)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(useAuth).mockReturnValue(
      createAuthValue({
        user: createUser({ role: "TENANT_ADMIN", tenantId: "tenant-1" }),
        permissions: ["catalog:read", "catalog:write"],
      }),
    );
    vi.mocked(tenantsService.list).mockResolvedValue({
      items: [],
      page: 1,
      limit: 100,
      total: 0,
    });
  });

  it("encola imágenes localmente sin subirlas hasta enviar y permite reordenar principal", () => {
    const { result } = renderHook(() => useCreateProductForm());
    const file1 = new File(["img1"], "uno.webp", { type: "image/webp" });
    const file2 = new File(["img2"], "dos.webp", { type: "image/webp" });

    act(() => {
      result.current.handleFilesSelected([file1, file2]);
    });

    expect(productImagesService.upload).not.toHaveBeenCalled();
    expect(result.current.pendingImagesCount).toBe(2);
    expect(result.current.imageDrafts.map((img) => img.fileName)).toEqual([
      "uno.webp",
      "dos.webp",
    ]);

    act(() => {
      result.current.setPrimaryImage(1);
    });

    expect(result.current.imageDrafts[0].fileName).toBe("dos.webp");

    act(() => {
      result.current.updateImageAltText(0, "Foto frontal");
    });

    expect(result.current.imageDrafts[0].altText).toBe("Foto frontal");
  });

  it("agrega una URL manual ya lista y rechaza archivos con formato no soportado", () => {
    const { result } = renderHook(() => useCreateProductForm());

    act(() => {
      result.current.setManualImageUrl("https://cdn.llmatiba.com/manual.png");
    });

    act(() => {
      result.current.handleAddManualUrl();
    });

    expect(result.current.imageDrafts).toHaveLength(1);
    expect(result.current.imageDrafts[0].uploadedUrl).toBe(
      "https://cdn.llmatiba.com/manual.png",
    );
    expect(result.current.pendingImagesCount).toBe(0);

    const badFile = new File(["txt"], "notas.txt", { type: "text/plain" });
    act(() => {
      result.current.handleFilesSelected([badFile]);
    });

    expect(productImagesService.upload).not.toHaveBeenCalled();
    expect(result.current.uploadError).toMatch(/formato no permitido/i);
  });

  it("no sube imágenes si la validación Zod falla al enviar", async () => {
    const { result } = renderHook(() => useCreateProductForm());
    const file = new File(["img"], "foto.png", { type: "image/png" });

    act(() => {
      result.current.handleFilesSelected([file]);
    });

    await act(async () => {
      await result.current.onSubmit();
    });

    expect(productImagesService.upload).not.toHaveBeenCalled();
    expect(productsService.create).not.toHaveBeenCalled();
  });
});
