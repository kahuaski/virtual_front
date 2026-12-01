import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { RequireAuth } from "@/guards/require-auth";
import { RequirePanelAccess } from "@/guards/require-panel-access";
import { RequirePermission } from "@/guards/require-permission";
import { useAuth } from "@/hooks/auth/use-auth";
import { createAuthValue, createUser } from "@/test/factories";

const router = vi.hoisted(() => ({
  replace: vi.fn(),
  pathname: "/catalog",
}));

vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace: router.replace }),
  usePathname: () => router.pathname,
}));

vi.mock("@/hooks/auth/use-auth", () => ({ useAuth: vi.fn() }));

const mockUseAuth = vi.mocked(useAuth);

describe("guards de sesión", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    router.pathname = "/catalog";
    mockUseAuth.mockReturnValue(createAuthValue());
  });

  describe("RequireAuth", () => {
    it("muestra carga y no renderiza hijos con status loading", () => {
      mockUseAuth.mockReturnValue(createAuthValue({ status: "loading" }));
      render(
        <RequireAuth>
          <p>Contenido protegido</p>
        </RequireAuth>,
      );

      expect(screen.getByText(/verificando sesión/i)).toBeInTheDocument();
      expect(screen.queryByText("Contenido protegido")).not.toBeInTheDocument();
    });

    it("redirige a sign-in con next codificado si no hay sesión", () => {
      mockUseAuth.mockReturnValue(
        createAuthValue({ status: "unauthenticated", user: null }),
      );
      render(
        <RequireAuth>
          <p>Contenido protegido</p>
        </RequireAuth>,
      );

      expect(router.replace).toHaveBeenCalledWith("/sign-in?next=%2Fcatalog");
      expect(screen.queryByText("Contenido protegido")).not.toBeInTheDocument();
    });

    it("renderiza los hijos con sesión autenticada", () => {
      render(
        <RequireAuth>
          <p>Contenido protegido</p>
        </RequireAuth>,
      );

      expect(screen.getByText("Contenido protegido")).toBeInTheDocument();
      expect(router.replace).not.toHaveBeenCalled();
    });
  });

  describe("RequirePanelAccess", () => {
    it("bloquea el acceso cuando el usuario tiene rol CUSTOMER", async () => {
      const signOut = vi.fn().mockResolvedValue(undefined);
      mockUseAuth.mockReturnValue(
        createAuthValue({
          status: "authenticated",
          user: createUser({ role: "CUSTOMER" }),
          signOut,
        }),
      );

      render(
        <RequirePanelAccess>
          <p>Panel administrativo</p>
        </RequirePanelAccess>,
      );

      expect(screen.getByText(/acceso restringido/i)).toBeInTheDocument();
      expect(
        screen.queryByText("Panel administrativo"),
      ).not.toBeInTheDocument();

      fireEvent.click(screen.getByRole("button", { name: /cerrar sesión/i }));

      await waitFor(() => {
        expect(signOut).toHaveBeenCalledOnce();
      });
    });

    it("permite el acceso a roles administrativos", () => {
      mockUseAuth.mockReturnValue(
        createAuthValue({
          status: "authenticated",
          user: createUser({ role: "TENANT_ADMIN" }),
        }),
      );

      render(
        <RequirePanelAccess>
          <p>Panel administrativo</p>
        </RequirePanelAccess>,
      );

      expect(screen.getByText("Panel administrativo")).toBeInTheDocument();
    });
  });

  describe("RequirePermission", () => {
    it("no renderiza hijos sin sesión autenticada", () => {
      mockUseAuth.mockReturnValue(
        createAuthValue({ status: "unauthenticated", user: null }),
      );
      render(
        <RequirePermission permission="catalog:read">
          <p>Catálogo</p>
        </RequirePermission>,
      );

      expect(screen.queryByText("Catálogo")).not.toBeInTheDocument();
    });

    it("muestra acceso no disponible sin el permiso", () => {
      mockUseAuth.mockReturnValue(
        createAuthValue({
          status: "authenticated",
          permissions: [],
          hasPermission: () => false,
        }),
      );
      render(
        <RequirePermission permission="catalog:read">
          <p>Catálogo</p>
        </RequirePermission>,
      );

      expect(screen.getByText(/acceso no disponible/i)).toBeInTheDocument();
      expect(screen.queryByText("Catálogo")).not.toBeInTheDocument();
    });

    it("renderiza los hijos con el permiso", () => {
      mockUseAuth.mockReturnValue(
        createAuthValue({
          status: "authenticated",
          permissions: ["catalog:read"],
          hasPermission: () => true,
        }),
      );
      render(
        <RequirePermission permission="catalog:read">
          <p>Catálogo</p>
        </RequirePermission>,
      );

      expect(screen.getByText("Catálogo")).toBeInTheDocument();
    });
  });
});
