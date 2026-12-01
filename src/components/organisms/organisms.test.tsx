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
import { RequirePanelAccess } from "@/guards/require-panel-access";
import { RequirePermission } from "@/guards/require-permission";
import { useAuthStatus } from "@/hooks/auth/use-auth-status";
import { useHomeAuthPanel } from "@/hooks/auth/use-home-auth-panel";
import { usePanelAccess } from "@/hooks/auth/use-panel-access";
import { usePermission } from "@/hooks/auth/use-permission";
import { useRequireAuth } from "@/hooks/auth/use-require-auth";
import { useProductList } from "@/hooks/catalog/use-product-list";
import { useDashboardNavigation } from "@/hooks/dashboard/use-dashboard-navigation";
import { useGlobalLoading } from "@/hooks/feedback/use-global-loading";
import type { Product } from "@/types/api";

vi.mock("@/hooks/auth/use-auth-status", () => ({ useAuthStatus: vi.fn() }));
vi.mock("@/hooks/auth/use-home-auth-panel", () => ({
  useHomeAuthPanel: vi.fn(),
}));
vi.mock("@/hooks/auth/use-panel-access", () => ({ usePanelAccess: vi.fn() }));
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

function makeProductListState(
  overrides: Partial<ReturnType<typeof useProductList>> = {},
): ReturnType<typeof useProductList> {
  return {
    items: [],
    filteredItems: [],
    page: 1,
    total: 0,
    totalPages: 1,
    loading: false,
    error: null,
    stats: {
      total: 0,
      optimalCount: 0,
      lowStockCount: 0,
      outOfStockCount: 0,
      criticalCount: 0,
    },
    search: "",
    kindFilter: "all",
    stockFilter: "all",
    hasActiveFilters: false,
    selectedIds: [],
    allSelected: false,
    canWriteCatalog: false,
    tenantLabel: "tenant-1",
    setSearch: vi.fn(),
    setKindFilter: vi.fn(),
    setStockFilter: vi.fn(),
    resetFilters: vi.fn(),
    filterCriticalStock: vi.fn(),
    toggleSelectAll: vi.fn(),
    toggleSelectRow: vi.fn(),
    refresh: vi.fn(),
    goToPreviousPage: vi.fn(),
    goToNextPage: vi.fn(),
    ...overrides,
  };
}

describe("organisms y guards (vista conectada a hooks)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("ProductList renderiza estados de carga, error, tabla y paginación", async () => {
    const user = userEvent.setup();
    const goToNextPage = vi.fn();

    vi.mocked(useProductList).mockReturnValue(
      makeProductListState({ loading: true }),
    );

    const { rerender } = render(<ProductList />);
    expect(screen.getByText("Cargando productos…")).toBeInTheDocument();

    vi.mocked(useProductList).mockReturnValue(
      makeProductListState({ error: "Fallo de catálogo" }),
    );

    rerender(<ProductList />);
    expect(screen.getByRole("alert")).toHaveTextContent("Fallo de catálogo");

    const sampleProduct: Product = {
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
    };

    vi.mocked(useProductList).mockReturnValue(
      makeProductListState({
        items: [sampleProduct],
        filteredItems: [sampleProduct],
        total: 2,
        totalPages: 2,
        stats: {
          total: 2,
          optimalCount: 0,
          lowStockCount: 1,
          outOfStockCount: 0,
          criticalCount: 1,
        },
        goToNextPage,
      }),
    );

    rerender(<ProductList />);
    expect(screen.getByText("Zapatillas")).toBeInTheDocument();
    expect(screen.getByText("49.90")).toBeInTheDocument();
    expect(
      screen.getByText(/alerta de stock en esta página/i),
    ).toBeInTheDocument();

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
    vi.mocked(useHomeAuthPanel).mockReturnValue({
      status: "unauthenticated",
      isAdminSession: false,
      isRestrictedRole: false,
      signingOut: false,
      handleSignOut: vi.fn(),
    });

    render(<HomeAuthPanel />);
    expect(screen.getByText("Ingresa al panel")).toBeInTheDocument();
  });

  it("DashboardNavbar y DashboardSidebar renderizan ítems desde useDashboardNavigation", () => {
    vi.mocked(useDashboardNavigation).mockReturnValue({
      items: [
        {
          href: "/dashboard",
          label: "Visión General",
          section: "operations",
          icon: "dashboard",
          active: true,
        },
      ],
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
      signingOut: false,
      mobileMenuOpen: true,
      openMobileMenu: vi.fn(),
      closeMobileMenu: vi.fn(),
      toggleMobileMenu: vi.fn(),
      handleSignOut: vi.fn(),
    });

    render(
      <>
        <DashboardNavbar />
        <DashboardSidebar />
      </>,
    );

    expect(screen.getAllByText("Visión General")).toHaveLength(2);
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

  it("RequireAuth, RequirePanelAccess y RequirePermission protegen el contenido", () => {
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

    vi.mocked(usePanelAccess).mockReturnValue({
      isAuthenticated: true,
      allowed: false,
      signingOut: false,
      handleSignOut: vi.fn(),
    });
    render(
      <RequirePanelAccess>
        <span>Panel</span>
      </RequirePanelAccess>,
    );
    expect(screen.getByText("Acceso restringido")).toBeInTheDocument();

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
