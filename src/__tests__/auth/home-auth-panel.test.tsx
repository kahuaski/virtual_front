import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { HomeAuthPanel } from "@/components/organisms/auth/home-auth-panel";
import { useAuth } from "@/hooks/auth/use-auth";
import { createAuthValue, createUser } from "@/test/factories";

const router = vi.hoisted(() => ({ replace: vi.fn() }));

vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace: router.replace }),
  usePathname: () => "/",
}));

vi.mock("@/hooks/auth/use-auth", () => ({ useAuth: vi.fn() }));

vi.mock("@/lib/ui/alerts", () => ({
  showGlobalError: vi.fn(),
  showGlobalValidationAlert: vi.fn(),
  reportUnexpectedError: vi.fn(),
}));

const mockUseAuth = vi.mocked(useAuth);

describe("HomeAuthPanel", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("muestra carga mientras se restaura la sesión", () => {
    mockUseAuth.mockReturnValue(createAuthValue({ status: "loading" }));
    render(<HomeAuthPanel />);

    expect(screen.getByText(/cargando sesión/i)).toBeInTheDocument();
  });

  it("muestra el formulario si no hay sesión", () => {
    mockUseAuth.mockReturnValue(
      createAuthValue({ status: "unauthenticated", user: null }),
    );
    render(<HomeAuthPanel />);

    expect(screen.getByText(/ingresa al panel/i)).toBeInTheDocument();
    expect(screen.getByLabelText("Email")).toBeInTheDocument();
  });

  it("redirige al dashboard si hay sesión administrativa activa", async () => {
    mockUseAuth.mockReturnValue(
      createAuthValue({
        status: "authenticated",
        user: createUser({ role: "TENANT_ADMIN" }),
      }),
    );
    render(<HomeAuthPanel />);

    expect(screen.getByText(/redirigiendo al panel/i)).toBeInTheDocument();
    await waitFor(() => {
      expect(router.replace).toHaveBeenCalledWith("/dashboard");
    });
  });

  it("bloquea el acceso a cuentas CUSTOMER y permite cerrar sesión", async () => {
    const signOut = vi.fn().mockResolvedValue(undefined);
    mockUseAuth.mockReturnValue(
      createAuthValue({
        status: "authenticated",
        user: createUser({ role: "CUSTOMER" }),
        signOut,
      }),
    );
    render(<HomeAuthPanel />);

    expect(screen.getByText(/acceso restringido/i)).toBeInTheDocument();
    expect(router.replace).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole("button", { name: /cerrar sesión/i }));

    await waitFor(() => {
      expect(signOut).toHaveBeenCalledOnce();
    });
  });
});
