import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { useAuth } from "@/hooks/auth/use-auth";
import { AuthProvider } from "@/providers/auth-provider";
import { createUser } from "@/test/factories";
import type { AuthTokenResponse, SignInInput } from "@/types/api";

const apiMock = vi.hoisted(() => ({
  refresh: vi.fn(),
  me: vi.fn(),
  signIn: vi.fn(),
  revoke: vi.fn(),
  configureHttpClient: vi.fn(),
}));

vi.mock("@/services/auth.service", () => ({
  authService: {
    refresh: apiMock.refresh,
    me: apiMock.me,
    signIn: apiMock.signIn,
    revoke: apiMock.revoke,
  },
}));

vi.mock("@/lib/http/client", () => ({
  configureHttpClient: apiMock.configureHttpClient,
}));

const tokens: AuthTokenResponse = {
  accessToken: "access-token",
  refreshToken: "refresh-token",
  expiresIn: 900,
};

function Consumer() {
  const { status, user, signIn, signOut, hasPermission } = useAuth();

  return (
    <div>
      <span data-testid="status">{status}</span>
      <span data-testid="email">{user?.email ?? ""}</span>
      <span data-testid="permission">
        {hasPermission("catalog:read") ? "sí" : "no"}
      </span>
      <button
        type="button"
        onClick={() =>
          void signIn({ email: "ana@example.com", password: "password123" })
        }
      >
        Entrar
      </button>
      <button type="button" onClick={() => void signOut()}>
        Salir
      </button>
    </div>
  );
}

describe("AuthProvider", () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  it("restaura la sesión al montarse", async () => {
    apiMock.refresh.mockResolvedValue(tokens);
    apiMock.me.mockResolvedValue(createUser());
    render(
      <AuthProvider>
        <Consumer />
      </AuthProvider>,
    );

    await waitFor(() => {
      expect(screen.getByTestId("status")).toHaveTextContent("authenticated");
    });
    expect(screen.getByTestId("email")).toHaveTextContent("ana@example.com");
    expect(screen.getByTestId("permission")).toHaveTextContent("sí");
    expect(apiMock.configureHttpClient).toHaveBeenCalledOnce();
  });

  it("queda sin sesión si falla el refresh", async () => {
    apiMock.refresh.mockRejectedValue(new Error("sin sesión"));
    render(
      <AuthProvider>
        <Consumer />
      </AuthProvider>,
    );

    await waitFor(() => {
      expect(screen.getByTestId("status")).toHaveTextContent("unauthenticated");
    });
    expect(apiMock.me).not.toHaveBeenCalled();
  });

  it("autentica tras un signIn válido", async () => {
    apiMock.refresh.mockRejectedValue(new Error("sin sesión"));
    apiMock.signIn.mockResolvedValue(tokens);
    apiMock.me.mockResolvedValue(createUser());
    render(
      <AuthProvider>
        <Consumer />
      </AuthProvider>,
    );

    await waitFor(() => {
      expect(screen.getByTestId("status")).toHaveTextContent("unauthenticated");
    });

    fireEvent.click(screen.getByRole("button", { name: "Entrar" }));

    await waitFor(() => {
      expect(apiMock.signIn).toHaveBeenCalledWith<[SignInInput]>({
        email: "ana@example.com",
        password: "password123",
      });
      expect(screen.getByTestId("status")).toHaveTextContent("authenticated");
    });
  });

  it("revoca y limpia la sesión al cerrar", async () => {
    apiMock.refresh.mockResolvedValue(tokens);
    apiMock.me.mockResolvedValue(createUser());
    apiMock.revoke.mockResolvedValue(undefined);
    render(
      <AuthProvider>
        <Consumer />
      </AuthProvider>,
    );

    await waitFor(() => {
      expect(screen.getByTestId("status")).toHaveTextContent("authenticated");
    });

    fireEvent.click(screen.getByRole("button", { name: "Salir" }));

    await waitFor(() => {
      expect(apiMock.revoke).toHaveBeenCalledOnce();
      expect(screen.getByTestId("status")).toHaveTextContent("unauthenticated");
    });
  });
});
