import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { AuthStatusCard } from "@/components/organisms/auth/auth-status-card";
import { HomeAuthPanel } from "@/components/organisms/auth/home-auth-panel";
import { ProductList } from "@/components/organisms/catalog/product-list";
import { DashboardNavbar } from "@/components/organisms/dashboard/dashboard-navbar";
import { DashboardSidebar } from "@/components/organisms/dashboard/dashboard-sidebar";
import { GlobalLoader } from "@/components/organisms/feedback/global-loader";
import { RequireAuth } from "@/guards/require-auth";
import { RequirePermission } from "@/guards/require-permission";
import { useAuth } from "@/hooks/auth/use-auth";
import { useAuthStatus } from "@/hooks/auth/use-auth-status";
import { usePermission } from "@/hooks/auth/use-permission";
import { useRequireAuth } from "@/hooks/auth/use-require-auth";
import { useProductList } from "@/hooks/catalog/use-product-list";
import { useDashboardNavigation } from "@/hooks/dashboard/use-dashboard-navigation";
import { useGlobalLoading } from "@/hooks/feedback/use-global-loading";

vi.mock("@/hooks/auth/use-auth", () => ({ useAuth: vi.fn() }));
vi.mock("@/hooks/auth/use-auth-status", () => ({ useAuthStatus: vi.fn() }));
vi.mock("@/hooks/auth/use-require-auth", () => ({ useRequireAuth: vi.fn() }));
vi.mock("@/hooks/auth/use-permission", () => ({ usePermission: vi.fn() }));
vi.mock("@/hooks/catalog/use-product-list", () => ({
  useProductList: vi.fn(),
}));
vi.mock("@/hooks/dashboard/use-dashboard-navigation", () => ({
  useDashboardNavigation: vi.fn(),
}));
vi.mock("@/hooks/feedback/use-global-loading", () => ({
  useGlobalLoading: vi.fn(),
}));
vi.mock("@/hooks/auth/use-sign-in-form", () => ({
  useSignInForm: () => ({
    register: () => ({ name: "field" }),
    errors: {},
    isSubmitting: false,
    isCheckingSession: false,
    onSubmit: vi.fn(),
  }),
}));

describe("organisms y guards (vista conectada a hooks)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("ProductList renderiza estados de carga, error, vacío y listado", async () => {
    const user = userEvent.setup();
    const goToNextPage = vi.fn();

    vi.mocked(useProductList).mockReturnValue({
      items: [],
      page: 1,
      totalPages: 1,
      loading: true,
      error: null,
      goToPreviousPage: vi.fn(),
      goToNextPage,
    });

    const { rerender } = render(<ProductList />);
    expect(screen.getByText("Cargando productos…")).toBeInTheDocument();

    vi.mocked(useProductList).mockReturnValue({
      items: [],
      page: 1,
      totalPages: 1,
      loading: false,
      error: "Fallo de catálogo",
      goToPreviousPage: vi.fn(),
      goToNextPage,
    });

    rerender(<ProductList />);
    expect(screen.getByRole("alert")).toHaveTextContent("Fallo de catálogo");

    vi.mocked(useProductList).mockReturnValue({
      items: [
        {
          id: "p1",
          tenantId: "t1",
          name: "Zapatillas",
          slug: "zapatillas",
          description: "Cómodas",
          kind: "STOCK",
          images: [],
          inventory: { stock: 4, unitPriceAmount: "49.90", currency: "USD" },
          pricing: null,
          isActive: true,
          createdAt: "",
          updatedAt: "",
        },
      ],
      page: 1,
      totalPages: 2,
      loading: false,
      error: null,
      goToPreviousPage: vi.fn(),
      goToNextPage,
    });

    rerender(<ProductList />);
    expect(screen.getByText("Zapatillas")).toBeInTheDocument();
    expect(screen.getByText("49.90 USD")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Siguiente" }));
    expect(goToNextPage).toHaveBeenCalledTimes(1);
  });

  it("AuthStatusCard oculta acceso a catálogo si canReadCatalog es false", () => {
    vi.mocked(useAuthStatus).mockReturnValue({
      status: "authenticated",
      user: {
        id: "u1",
        email: "cliente@llmatiba.com",
        role: "CUSTOMER",
        tenantId: "t1",
        createdAt: "",
        updatedAt: "",
        permissions: [],
      },
      permissions: [],
      canReadCatalog: false,
      busy: false,
      handleRefresh: vi.fn(),
      handleSignOut: vi.fn(),
    });

    render(<AuthStatusCard />);
    expect(screen.getByText("cliente@llmatiba.com")).toBeInTheDocument();
    expect(screen.queryByText("Ir al catálogo")).not.toBeInTheDocument();
  });

  it("HomeAuthPanel muestra login cuando no hay sesión", () => {
    vi.mocked(useAuth).mockReturnValue({
      status: "unauthenticated",
      user: null,
      permissions: [],
      signIn: vi.fn(),
      signOut: vi.fn(),
      refreshSession: vi.fn(),
      hasPermission: vi.fn(),
    });

    render(<HomeAuthPanel />);
    expect(screen.getByText("Ingresa para continuar")).toBeInTheDocument();
  });

  it("DashboardNavbar y DashboardSidebar renderizan ítems desde useDashboardNavigation", () => {
    vi.mocked(useDashboardNavigation).mockReturnValue({
      items: [{ href: "/dashboard", label: "Dashboard", active: true }],
      user: {
        id: "u1",
        email: "admin@llmatiba.com",
        role: "TENANT_ADMIN",
        tenantId: "t1",
        createdAt: "",
        updatedAt: "",
        permissions: ["catalog:read"],
      },
      status: "authenticated",
      permissions: ["catalog:read"],
      userInitial: "A",
    });

    render(
      <>
        <DashboardNavbar />
        <DashboardSidebar />
      </>,
    );

    expect(screen.getAllByText("Dashboard")).toHaveLength(2);
    expect(screen.getByText("1 permisos")).toBeInTheDocument();
  });

  it("GlobalLoader solo se muestra cuando useGlobalLoading es true", () => {
    vi.mocked(useGlobalLoading).mockReturnValue(false);
    const { rerender } = render(<GlobalLoader />);
    expect(screen.queryByText("Cargando…")).not.toBeInTheDocument();

    vi.mocked(useGlobalLoading).mockReturnValue(true);
    rerender(<GlobalLoader />);
    expect(screen.getByText("Cargando…")).toBeInTheDocument();
  });

  it("RequireAuth y RequirePermission protegen el contenido", () => {
    vi.mocked(useRequireAuth).mockReturnValue({ status: "loading" });
    const { rerender } = render(
      <RequireAuth>
        <span>Contenido</span>
      </RequireAuth>,
    );
    expect(screen.getByText("Verificando sesión…")).toBeInTheDocument();

    vi.mocked(useRequireAuth).mockReturnValue({ status: "authenticated" });
    rerender(
      <RequireAuth>
        <span>Contenido</span>
      </RequireAuth>,
    );
    expect(screen.getByText("Contenido")).toBeInTheDocument();

    vi.mocked(usePermission).mockReturnValue({
      isAuthenticated: true,
      allowed: false,
    });
    render(
      <RequirePermission permission="catalog:read">
        <span>Catálogo</span>
      </RequirePermission>,
    );
    expect(screen.getByText("Acceso no disponible")).toBeInTheDocument();
  });
});
