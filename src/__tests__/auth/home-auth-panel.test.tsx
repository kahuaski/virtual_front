import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { HomeAuthPanel } from "@/components/organisms/auth/home-auth-panel";
import { useAuth } from "@/hooks/auth/use-auth";
import { createAuthValue } from "@/test/factories";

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

    expect(screen.getByText(/ingresa para continuar/i)).toBeInTheDocument();
    expect(screen.getByLabelText("Email")).toBeInTheDocument();
  });

  it("muestra el estado de sesión si está autenticado", () => {
    mockUseAuth.mockReturnValue(createAuthValue({ status: "authenticated" }));
    render(<HomeAuthPanel />);

    expect(screen.getByText("Estado de sesión")).toBeInTheDocument();
    expect(screen.getByText(/verificar sesión/i)).toBeInTheDocument();
  });
});
