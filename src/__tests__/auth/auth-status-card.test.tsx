import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { AuthStatusCard } from "@/components/organisms/auth/auth-status-card";
import { useAuth } from "@/hooks/auth/use-auth";
import { ApiError } from "@/lib/http/api-error";
import { showGlobalError } from "@/lib/ui/alerts";
import { createAuthValue, createUser } from "@/test/factories";

vi.mock("@/hooks/auth/use-auth", () => ({ useAuth: vi.fn() }));

vi.mock("@/lib/ui/alerts", () => ({
  showGlobalError: vi.fn(),
  reportUnexpectedError: vi.fn((error: unknown) => {
    if (!(error instanceof ApiError)) {
      showGlobalError(error);
    }
  }),
}));

const mockUseAuth = vi.mocked(useAuth);
const mockShowGlobalError = vi.mocked(showGlobalError);

describe("AuthStatusCard", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockUseAuth.mockReturnValue(createAuthValue());
  });

  it("muestra la sesión autenticada y el enlace de catálogo permitido", () => {
    mockUseAuth.mockReturnValue(
      createAuthValue({
        user: createUser({ email: "ana@example.com", role: "TENANT_ADMIN" }),
        permissions: ["catalog:read"],
      }),
    );
    render(<AuthStatusCard />);

    expect(screen.getByText("ana@example.com")).toBeInTheDocument();
    expect(screen.getByText("TENANT_ADMIN")).toBeInTheDocument();
    expect(screen.getByText("catalog:read")).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: /ir al catálogo/i }),
    ).toHaveAttribute("href", "/catalog");
  });

  it("oculta el enlace de catálogo sin el permiso", () => {
    mockUseAuth.mockReturnValue(
      createAuthValue({ permissions: [], hasPermission: () => false }),
    );
    render(<AuthStatusCard />);

    expect(
      screen.queryByRole("link", { name: /ir al catálogo/i }),
    ).not.toBeInTheDocument();
  });

  it("renueva la sesión al pulsar Verificar sesión", async () => {
    const refreshSession = vi.fn().mockResolvedValue(undefined);
    mockUseAuth.mockReturnValue(createAuthValue({ refreshSession }));
    render(<AuthStatusCard />);

    fireEvent.click(screen.getByRole("button", { name: /verificar sesión/i }));

    await waitFor(() => {
      expect(refreshSession).toHaveBeenCalledOnce();
    });
  });

  it("reporta errores de cierre de sesión y reactiva el botón", async () => {
    const signOut = vi.fn().mockRejectedValue(new Error("no se pudo salir"));
    mockUseAuth.mockReturnValue(createAuthValue({ signOut }));
    render(<AuthStatusCard />);

    const button = screen.getByRole("button", { name: /cerrar sesión/i });
    fireEvent.click(button);

    await waitFor(() => {
      expect(signOut).toHaveBeenCalledOnce();
      expect(mockShowGlobalError).toHaveBeenCalledWith(expect.any(Error));
      expect(button).toBeEnabled();
    });
  });
});
