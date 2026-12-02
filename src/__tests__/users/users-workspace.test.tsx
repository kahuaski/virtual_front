import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { UsersWorkspace } from "@/components/organisms/users/users-workspace";
import { useAuth } from "@/hooks/auth/use-auth";
import { rbacService } from "@/services/rbac.service";
import { tenantsService } from "@/services/tenants.service";
import { usersService } from "@/services/users.service";
import type { RbacRole, User } from "@/types/api";

vi.mock("@/hooks/auth/use-auth", () => ({
  useAuth: vi.fn(),
}));

vi.mock("@/services/users.service", () => ({
  usersService: {
    list: vi.fn(),
    create: vi.fn(),
  },
}));

vi.mock("@/services/tenants.service", () => ({
  tenantsService: {
    list: vi.fn(),
  },
}));

vi.mock("@/services/rbac.service", () => ({
  rbacService: {
    listRoles: vi.fn(),
    assignUserRole: vi.fn(),
  },
}));

const sampleRoles: RbacRole[] = [
  {
    id: "role-staff",
    key: "TENANT_STAFF",
    code: "TENANT_STAFF",
    name: "Staff Tenant",
    description: "Rol base staff",
    scope: "GLOBAL",
    tenantId: null,
    status: "ACTIVE",
    isSystem: true,
    permissions: [],
    createdAt: "2026-01-01T00:00:00.000Z",
    updatedAt: "2026-01-01T00:00:00.000Z",
  },
  {
    id: "role-bodega",
    key: "tenant:t1:BODEGA",
    code: "BODEGA",
    name: "Supervisor Bodega",
    description: "Gestiona stock",
    scope: "TENANT",
    tenantId: "t1",
    status: "ACTIVE",
    isSystem: false,
    permissions: [],
    createdAt: "2026-01-01T00:00:00.000Z",
    updatedAt: "2026-01-01T00:00:00.000Z",
  },
];

const sampleUsers: User[] = [
  {
    id: "u-admin",
    email: "admin@llmatiba.com",
    role: "TENANT_ADMIN",
    roleId: "role-admin",
    tenantId: "t1",
    createdAt: "2026-01-01T00:00:00.000Z",
    updatedAt: "2026-01-01T00:00:00.000Z",
  },
  {
    id: "u-staff",
    email: "operador@llmatiba.com",
    role: "TENANT_STAFF",
    roleId: "role-staff",
    tenantId: "t1",
    createdAt: "2026-01-02T00:00:00.000Z",
    updatedAt: "2026-01-02T00:00:00.000Z",
  },
];

describe("UsersWorkspace", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(useAuth).mockReturnValue({
      status: "authenticated",
      user: {
        id: "u-admin",
        email: "admin@llmatiba.com",
        role: "TENANT_ADMIN",
        tenantId: "t1",
        createdAt: "",
        updatedAt: "",
        permissions: ["users:read", "users:create"],
      },
      permissions: ["users:read", "users:create"],
      signIn: vi.fn(),
      signOut: vi.fn(),
      refreshSession: vi.fn(),
      hasPermission: vi.fn(
        (permission) =>
          permission === "users:read" || permission === "users:create",
      ),
    });

    vi.mocked(usersService.list).mockResolvedValue({
      items: sampleUsers,
      page: 1,
      limit: 15,
      total: 2,
    });
    vi.mocked(rbacService.listRoles).mockResolvedValue(sampleRoles);
    vi.mocked(tenantsService.list).mockResolvedValue({
      items: [],
      page: 1,
      limit: 100,
      total: 0,
    });
  });

  it("lista usuarios, crea un usuario nuevo con rol personalizado y reasigna rol inline", async () => {
    const user = userEvent.setup();

    vi.mocked(usersService.create).mockResolvedValue({
      id: "u-new",
      email: "bodega@llmatiba.com",
      role: "TENANT_STAFF",
      roleId: "role-bodega",
      tenantId: "t1",
      createdAt: "2026-01-03T00:00:00.000Z",
      updatedAt: "2026-01-03T00:00:00.000Z",
    });

    vi.mocked(rbacService.assignUserRole).mockResolvedValue({
      id: "u-staff",
      email: "operador@llmatiba.com",
      role: "TENANT_STAFF",
      roleId: "role-bodega",
      tenantId: "t1",
    });

    render(<UsersWorkspace />);

    expect(
      await screen.findByText("operador@llmatiba.com"),
    ).toBeInTheDocument();

    // Reasignación inline de rol
    const rowRoleSelect = screen.getByLabelText(
      "Cambiar rol de operador@llmatiba.com",
    );
    await user.selectOptions(rowRoleSelect, "role-bodega");
    await user.click(screen.getByRole("button", { name: "Asignar rol" }));

    await waitFor(() => {
      expect(rbacService.assignUserRole).toHaveBeenCalledWith(
        "u-staff",
        { roleId: "role-bodega" },
        undefined,
      );
    });

    // Abrir formulario y crear usuario
    await user.click(screen.getByRole("button", { name: /Nuevo usuario/i }));
    await user.type(
      screen.getByLabelText("Correo electrónico"),
      "bodega@llmatiba.com",
    );
    await user.type(
      screen.getByLabelText("Contraseña inicial"),
      "Password123!",
    );
    await user.selectOptions(
      screen.getByLabelText("Rol RBAC específico (opcional)"),
      "role-bodega",
    );

    await user.click(screen.getByRole("button", { name: /Crear usuario/i }));

    await waitFor(() => {
      expect(usersService.create).toHaveBeenCalledWith({
        email: "bodega@llmatiba.com",
        password: "Password123!",
        tenantId: "t1",
        role: "TENANT_STAFF",
        roleId: "role-bodega",
      });
    });
  });
});
