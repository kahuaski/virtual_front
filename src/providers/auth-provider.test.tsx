import { act, renderHook, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { useAuth } from "@/hooks/auth/use-auth";
import { AuthProvider } from "@/providers/auth-provider";
import { authService } from "@/services/auth.service";
import type { AuthUser } from "@/types/api";

vi.mock("@/services/auth.service", () => ({
  authService: {
    signIn: vi.fn(),
    refresh: vi.fn(),
    revoke: vi.fn(),
    me: vi.fn(),
  },
}));

const mockUser: AuthUser = {
  id: "u1",
  email: "admin@llmatiba.com",
  role: "TENANT_ADMIN",
  tenantId: "t1",
  createdAt: "2026-01-01T00:00:00Z",
  updatedAt: "2026-01-01T00:00:00Z",
  permissions: ["catalog:read", "catalog:write"],
};

function wrapper({ children }: { children: ReactNode }) {
  return <AuthProvider>{children}</AuthProvider>;
}

describe("AuthProvider y useAuth", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("lanza error si useAuth se usa fuera de AuthProvider", () => {
    expect(() => renderHook(() => useAuth())).toThrow(
      "useAuth debe usarse dentro de AuthProvider",
    );
  });

  it("restaura sesión al montar cuando refresh y me tienen éxito", async () => {
    vi.mocked(authService.refresh).mockResolvedValueOnce({
      accessToken: "token-1",
      refreshToken: "ignored",
      expiresIn: 900,
    });
    vi.mocked(authService.me).mockResolvedValueOnce(mockUser);

    const { result } = renderHook(() => useAuth(), { wrapper });

    await waitFor(() => {
      expect(result.current.status).toBe("authenticated");
    });

    expect(result.current.user).toEqual(mockUser);
    expect(result.current.hasPermission("catalog:read")).toBe(true);
    expect(result.current.hasPermission("users:create")).toBe(false);
  });

  it("pasa a unauthenticated si me() falla tras refresh", async () => {
    vi.mocked(authService.refresh).mockResolvedValueOnce({
      accessToken: "token-1",
      refreshToken: "ignored",
      expiresIn: 900,
    });
    vi.mocked(authService.me).mockRejectedValueOnce(new Error("boom"));

    const { result } = renderHook(() => useAuth(), { wrapper });

    await waitFor(() => {
      expect(result.current.status).toBe("unauthenticated");
    });

    expect(result.current.user).toBeNull();
  });

  it("autentica con signIn y limpia sesión en signOut", async () => {
    vi.mocked(authService.refresh).mockRejectedValueOnce(
      new Error("no cookie"),
    );
    vi.mocked(authService.signIn).mockResolvedValueOnce({
      accessToken: "token-2",
      refreshToken: "ignored",
      expiresIn: 900,
    });
    vi.mocked(authService.me).mockResolvedValueOnce(mockUser);
    vi.mocked(authService.revoke).mockResolvedValueOnce(undefined);

    const { result } = renderHook(() => useAuth(), { wrapper });

    await waitFor(() => {
      expect(result.current.status).toBe("unauthenticated");
    });

    await act(async () => {
      await result.current.signIn({
        email: "admin@llmatiba.com",
        password: "password123",
      });
    });

    expect(result.current.status).toBe("authenticated");
    expect(result.current.user?.email).toBe("admin@llmatiba.com");

    await act(async () => {
      await result.current.signOut();
    });

    expect(result.current.status).toBe("unauthenticated");
    expect(result.current.user).toBeNull();
  });
});
