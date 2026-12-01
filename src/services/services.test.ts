import { beforeEach, describe, expect, it, vi } from "vitest";
import { http } from "@/lib/http/client";
import {
  authService,
  inventoryService,
  offersService,
  productImagesService,
  productsService,
  services,
  tenantsService,
  usersService,
} from "@/services";

vi.mock("@/lib/http/client", () => ({
  http: {
    get: vi.fn(),
    post: vi.fn(),
    patch: vi.fn(),
    delete: vi.fn(),
  },
}));

describe("services", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("expone todos los servicios desde el índice", () => {
    expect(services.auth).toBe(authService);
    expect(services.products).toBe(productsService);
    expect(services.productImages).toBe(productImagesService);
    expect(services.inventory).toBe(inventoryService);
    expect(services.offers).toBe(offersService);
    expect(services.tenants).toBe(tenantsService);
    expect(services.users).toBe(usersService);
  });

  describe("authService", () => {
    it("llama /auth/sign-in sin auth ni refresh", async () => {
      const credentials = {
        email: "admin@llmatiba.com",
        password: "secret123",
      };
      await authService.signIn(credentials);

      expect(http.post).toHaveBeenCalledWith("/auth/sign-in", {
        body: credentials,
        skipAuth: true,
        skipRefresh: true,
      });
    });

    it("llama /auth/refresh, /auth/revoke y /auth/me", async () => {
      await authService.refresh();
      await authService.revoke();
      await authService.me();

      expect(http.post).toHaveBeenCalledWith("/auth/refresh", {
        skipAuth: true,
        skipRefresh: true,
      });
      expect(http.post).toHaveBeenCalledWith("/auth/revoke", {
        skipAuth: true,
        skipRefresh: true,
      });
      expect(http.get).toHaveBeenCalledWith("/auth/me");
    });
  });

  describe("productsService", () => {
    it("envía params y signal al listar productos", async () => {
      const controller = new AbortController();
      await productsService.list({ page: 2, limit: 12 }, controller.signal);

      expect(http.get).toHaveBeenCalledWith("/products", {
        params: { page: 2, limit: 12 },
        signal: controller.signal,
      });
    });

    it("codifica el id en getById y update", async () => {
      await productsService.getById("prod/1");
      await productsService.update("prod/1", { name: "Nuevo" });

      expect(http.get).toHaveBeenCalledWith("/products/prod%2F1", {
        signal: undefined,
      });
      expect(http.patch).toHaveBeenCalledWith("/products/prod%2F1", {
        body: { name: "Nuevo" },
      });
    });
    it("envía header x-tenant-id al crear producto solo cuando tenantId está presente", async () => {
      await productsService.create({
        tenantId: "tenant-99",
        name: "Zapatilla",
        description: "Desc",
        kind: "STOCK",
        isActive: true,
        inventory: null,
        images: [],
      });

      expect(http.post).toHaveBeenCalledWith("/products", {
        headers: { "x-tenant-id": "tenant-99" },
        body: expect.objectContaining({
          tenantId: "tenant-99",
          name: "Zapatilla",
        }),
      });

      await productsService.create({
        name: "Gorra",
        description: "Desc",
        kind: "STOCK",
        isActive: true,
        inventory: null,
        images: [],
      });

      expect(http.post).toHaveBeenLastCalledWith("/products", {
        headers: undefined,
        body: expect.objectContaining({ name: "Gorra" }),
      });
    });

    it("sube imagen en FormData al endpoint /product-images y pasa tenantId por query y header x-tenant-id", async () => {
      const file = new File(["binary"], "foto.png", { type: "image/png" });
      await productImagesService.upload(file, { tenantId: "tenant-99" });

      expect(http.post).toHaveBeenCalledWith(
        "/product-images",
        expect.objectContaining({
          params: { tenantId: "tenant-99" },
          headers: { "x-tenant-id": "tenant-99" },
          body: expect.any(FormData),
        }),
      );

      const [, options] = vi.mocked(http.post).mock.calls[0];
      const sentFormData = options?.body as FormData;
      expect(sentFormData.get("file")).toBe(file);
    });
  });

  describe("inventoryService, offersService, tenantsService y usersService", () => {
    it("construye rutas anidadas correctamente para inventario y ofertas", async () => {
      await inventoryService.get("p1");
      await inventoryService.remove("p1");
      await offersService.activate("p1", "o1", "t1");
      await offersService.deactivate("p1", "o1");

      expect(http.get).toHaveBeenCalledWith("/products/p1/inventory");
      expect(http.delete).toHaveBeenCalledWith("/products/p1/inventory");
      expect(http.post).toHaveBeenCalledWith(
        "/products/p1/offers/o1/activate",
        {
          params: { tenantId: "t1" },
        },
      );
      expect(http.post).toHaveBeenCalledWith(
        "/products/p1/offers/o1/deactivate",
        { params: { tenantId: undefined } },
      );
    });

    it("consulta tenants y usuarios", async () => {
      await tenantsService.list({ isActive: true });
      await usersService.list({ page: 1, limit: 10 });

      expect(http.get).toHaveBeenCalledWith("/tenants", {
        params: { isActive: true },
      });
      expect(http.get).toHaveBeenCalledWith("/users", {
        params: { page: 1, limit: 10 },
      });
    });
  });
});
