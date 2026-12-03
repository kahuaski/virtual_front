import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { BannersWorkspace } from "@/components/organisms/banners/banners-workspace";
import { useAuth } from "@/hooks/auth/use-auth";
import { bannersService } from "@/services/banners.service";
import { tenantsService } from "@/services/tenants.service";
import type { Banner } from "@/types/api";

vi.mock("@/hooks/auth/use-auth", () => ({
  useAuth: vi.fn(),
}));

vi.mock("@/services/banners.service", () => ({
  bannersService: {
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

const sampleBanner: Banner = {
  id: "b-1",
  tenantId: "t1",
  title: "Cyber Week 30%",
  imageUrl: "https://cdn.example.com/cyber.webp",
  linkUrl: "/ofertas",
  startsAt: null,
  endsAt: null,
  isActive: true,
  currentlyActive: true,
  position: 0,
  createdAt: "2026-12-01T00:00:00.000Z",
  updatedAt: "2026-12-01T00:00:00.000Z",
};

describe("BannersWorkspace", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(useAuth).mockReturnValue({
      status: "authenticated",
      user: {
        id: "u1",
        email: "admin@llmatiba.com",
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

    vi.mocked(bannersService.list).mockResolvedValue({
      items: [sampleBanner],
      page: 1,
      limit: 12,
      total: 1,
    });
    vi.mocked(tenantsService.list).mockResolvedValue({
      items: [],
      page: 1,
      limit: 100,
      total: 0,
    });
  });

  it("lista banners, crea uno nuevo y permite pausar un banner existente", async () => {
    const user = userEvent.setup();

    vi.mocked(bannersService.create).mockResolvedValue({
      ...sampleBanner,
      id: "b-2",
      title: "Navidad 2026",
    });
    vi.mocked(bannersService.update).mockResolvedValue({
      ...sampleBanner,
      isActive: false,
      currentlyActive: false,
    });

    render(<BannersWorkspace />);

    expect(await screen.findByText("Cyber Week 30%")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Pausar" }));
    await waitFor(() => {
      expect(bannersService.update).toHaveBeenCalledWith("b-1", {
        tenantId: undefined,
        isActive: false,
      });
    });

    await user.click(screen.getByRole("button", { name: /Nuevo banner/i }));
    await user.type(screen.getByLabelText("Título del banner"), "Navidad 2026");
    await user.type(
      screen.getByLabelText("URL de imagen"),
      "https://cdn.example.com/navidad.webp",
    );
    await user.click(screen.getByRole("button", { name: "Crear banner" }));

    await waitFor(() => {
      expect(bannersService.create).toHaveBeenCalledWith(
        expect.objectContaining({
          title: "Navidad 2026",
          imageUrl: "https://cdn.example.com/navidad.webp",
          isActive: true,
          position: 0,
        }),
      );
    });
  });
});
