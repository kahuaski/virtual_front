import { act, renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { useAuth } from "@/hooks/auth/use-auth";
import { useAuthStatus } from "@/hooks/auth/use-auth-status";
import { useHomeAuthPanel } from "@/hooks/auth/use-home-auth-panel";
import { usePanelAccess } from "@/hooks/auth/use-panel-access";
import { usePermission } from "@/hooks/auth/use-permission";
import { useRequireAuth } from "@/hooks/auth/use-require-auth";
import { useSignInForm } from "@/hooks/auth/use-sign-in-form";
import { ApiError } from "@/lib/http/api-error";
import { showGlobalError, showGlobalValidationAlert } from "@/lib/ui/alerts";
import { createUser } from "@/test/factories";

const replaceMock = vi.fn();
let pathnameMock = "/catalog";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace: replaceMock }),
  usePathname: () => pathnameMock,
}));

vi.mock("@/hooks/auth/use-auth", () => ({
  useAuth: vi.fn(),
}));

vi.mock("@/lib/ui/alerts", () => ({
  showGlobalError: vi.fn(),
  showGlobalValidationAlert: vi.fn(),
  reportUnexpectedError: vi.fn((error: unknown) => {
    if (!(error instanceof ApiError)) {
      showGlobalError(error);
    }
  }),
}));

function mockAuthState(overrides: Partial<ReturnType<typeof useAuth>> = {}) {
  vi.mocked(useAuth).mockReturnValue({
    status: "unauthenticated",
    user: null,
    permissions: [],
    signIn: vi.fn().mockResolvedValue(undefined),
    signOut: vi.fn().mockResolvedValue(undefined),
    refreshSession: vi.fn().mockResolvedValue(undefined),
    hasPermission: vi.fn().mockReturnValue(false),
    ...overrides,
  });
}

describe("hooks de auth", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    pathnameMock = "/catalog";
  });

  describe("useSignInForm", () => {
    it("redirige a safeNextPath cuando el usuario ya está autenticado", () => {
      mockAuthState({ status: "authenticated" });

      renderHook(() => useSignInForm("/catalog"));

      expect(replaceMock).toHaveBeenCalledWith("/catalog");
    });

    it("reporta alerta de validación global si el formulario es inválido", async () => {
      mockAuthState({ status: "unauthenticated" });

      const { result } = renderHook(() => useSignInForm());

      await act(async () => {
        await result.current.onSubmit();
      });

      expect(showGlobalValidationAlert).toHaveBeenCalledTimes(1);
    });
  });

  describe("useAuthStatus", () => {
    it("expone canReadCatalog y ejecuta refresh/signOut limpiando busy", async () => {
      const refreshSession = vi.fn().mockResolvedValue(undefined);
      const signOut = vi.fn().mockResolvedValue(undefined);

      mockAuthState({
        status: "authenticated",
        hasPermission: vi.fn((p) => p === "catalog:read"),
        refreshSession,
        signOut,
      });

      const { result } = renderHook(() => useAuthStatus());
      expect(result.current.canReadCatalog).toBe(true);
      expect(result.current.busy).toBe(false);

      await act(async () => {
        await result.current.handleRefresh();
      });
      expect(refreshSession).toHaveBeenCalledTimes(1);
      expect(result.current.busy).toBe(false);

      await act(async () => {
        await result.current.handleSignOut();
      });
      expect(signOut).toHaveBeenCalledTimes(1);
      expect(result.current.busy).toBe(false);
    });
  });

  describe("useRequireAuth, usePanelAccess y usePermission", () => {
    it("redirige a /sign-in con next codificado si no está autenticado", () => {
      pathnameMock = "/catalog";
      mockAuthState({ status: "unauthenticated" });

      renderHook(() => useRequireAuth());

      expect(replaceMock).toHaveBeenCalledWith("/sign-in?next=%2Fcatalog");
    });

    it("bloquea cuentas CUSTOMER en usePanelAccess y permite roles administrativos", async () => {
      const signOut = vi.fn().mockResolvedValue(undefined);

      mockAuthState({
        status: "authenticated",
        user: createUser({ role: "CUSTOMER" }),
        signOut,
      });

      const customer = renderHook(() => usePanelAccess());
      expect(customer.result.current.isAuthenticated).toBe(true);
      expect(customer.result.current.allowed).toBe(false);

      await act(async () => {
        await customer.result.current.handleSignOut();
      });
      expect(signOut).toHaveBeenCalledTimes(1);

      mockAuthState({
        status: "authenticated",
        user: createUser({ role: "TENANT_ADMIN" }),
      });

      const admin = renderHook(() => usePanelAccess());
      expect(admin.result.current.allowed).toBe(true);
    });

    it("evalúa permisos solo cuando está autenticado", () => {
      mockAuthState({
        status: "authenticated",
        hasPermission: vi.fn((p) => p === "catalog:read"),
      });

      const allowed = renderHook(() => usePermission("catalog:read"));
      expect(allowed.result.current).toEqual({
        isAuthenticated: true,
        allowed: true,
      });

      const denied = renderHook(() => usePermission("users:create"));
      expect(denied.result.current).toEqual({
        isAuthenticated: true,
        allowed: false,
      });
    });
  });

  describe("useHomeAuthPanel", () => {
    it("redirige a /dashboard cuando hay sesión administrativa", () => {
      mockAuthState({
        status: "authenticated",
        user: createUser({ role: "TENANT_STAFF" }),
      });

      const { result } = renderHook(() => useHomeAuthPanel());
      expect(result.current.isAdminSession).toBe(true);
      expect(result.current.isRestrictedRole).toBe(false);
      expect(replaceMock).toHaveBeenCalledWith("/dashboard");
    });

    it("marca rol restringido y no redirige cuando es CUSTOMER", () => {
      mockAuthState({
        status: "authenticated",
        user: createUser({ role: "CUSTOMER" }),
      });

      const { result } = renderHook(() => useHomeAuthPanel());
      expect(result.current.isAdminSession).toBe(false);
      expect(result.current.isRestrictedRole).toBe(true);
      expect(replaceMock).not.toHaveBeenCalled();
    });
  });
});
