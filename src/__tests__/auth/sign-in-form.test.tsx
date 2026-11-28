import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { SignInForm } from "@/components/organisms/auth/sign-in-form";
import { useAuth } from "@/hooks/auth/use-auth";
import { ApiError } from "@/lib/http/api-error";
import { showGlobalError, showGlobalValidationAlert } from "@/lib/ui/alerts";
import { createAuthValue } from "@/test/factories";

const router = vi.hoisted(() => ({ replace: vi.fn() }));

vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace: router.replace }),
  usePathname: () => "/sign-in",
}));

vi.mock("@/hooks/auth/use-auth", () => ({ useAuth: vi.fn() }));

vi.mock("@/lib/ui/alerts", () => ({
  showGlobalError: vi.fn(),
  showGlobalValidationAlert: vi.fn(),
  reportUnexpectedError: vi.fn((error: unknown) => {
    if (!(error instanceof ApiError)) {
      showGlobalError(error);
    }
  }),
}));

const mockUseAuth = vi.mocked(useAuth);
const mockShowGlobalError = vi.mocked(showGlobalError);
const mockShowGlobalValidationAlert = vi.mocked(showGlobalValidationAlert);

describe("SignInForm", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockUseAuth.mockReturnValue(createAuthValue({ status: "unauthenticated" }));
  });

  it("muestra errores de validación y los envía a la alerta global", async () => {
    render(<SignInForm />);

    fireEvent.click(screen.getByRole("button", { name: "Ingresar" }));

    expect(
      await screen.findByText("Introduce un email válido"),
    ).toBeInTheDocument();
    expect(
      screen.getByText("La contraseña debe tener al menos 8 caracteres"),
    ).toBeInTheDocument();
    await waitFor(() => {
      expect(mockShowGlobalValidationAlert).toHaveBeenCalledWith([
        "Introduce un email válido",
        "La contraseña debe tener al menos 8 caracteres",
      ]);
    });
  });

  it("envía credenciales válidas a signIn", async () => {
    const signIn = vi.fn().mockResolvedValue(undefined);
    mockUseAuth.mockReturnValue(
      createAuthValue({ status: "unauthenticated", signIn }),
    );
    render(<SignInForm />);

    fireEvent.change(screen.getByLabelText("Email"), {
      target: { value: "ana@example.com" },
    });
    fireEvent.change(screen.getByLabelText("Contraseña"), {
      target: { value: "password123" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Ingresar" }));

    await waitFor(() => {
      expect(signIn).toHaveBeenCalledWith({
        email: "ana@example.com",
        password: "password123",
      });
    });
  });

  it("reporta errores que no vienen de la API", async () => {
    const signIn = vi.fn().mockRejectedValue(new Error("fallo inesperado"));
    mockUseAuth.mockReturnValue(
      createAuthValue({ status: "unauthenticated", signIn }),
    );
    render(<SignInForm />);

    fireEvent.change(screen.getByLabelText("Email"), {
      target: { value: "ana@example.com" },
    });
    fireEvent.change(screen.getByLabelText("Contraseña"), {
      target: { value: "password123" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Ingresar" }));

    await waitFor(() => {
      expect(mockShowGlobalError).toHaveBeenCalledWith(expect.any(Error));
    });
  });

  it.each([
    [undefined, "/dashboard"],
    ["//portal-malicioso", "/dashboard"],
    ["/sign-in", "/dashboard"],
    ["/catalog", "/catalog"],
  ])("redirige de forma segura para next=%s", async (next, expected) => {
    mockUseAuth.mockReturnValue(createAuthValue({ status: "authenticated" }));
    render(<SignInForm next={next} />);

    await waitFor(() => {
      expect(router.replace).toHaveBeenCalledWith(expected);
    });
  });
});
