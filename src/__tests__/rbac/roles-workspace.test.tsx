import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { RolesWorkspace } from "@/components/organisms/rbac/roles-workspace";
import { useAuth } from "@/hooks/auth/use-auth";
import { rbacService } from "@/services/rbac.service";
import { tenantsService } from "@/services/tenants.service";
import type { RbacAction, RbacPermission, RbacRole } from "@/types/api";

vi.mock("@/hooks/auth/use-auth", () => ({
  useAuth: vi.fn(),
}));

vi.mock("@/services/rbac.service", () => ({
  rbacService: {
    listRoles: vi.fn(),
    createRole: vi.fn(),
    updateRole: vi.fn(),
    replaceRolePermissions: vi.fn(),
    deleteRole: vi.fn(),
    listPermissions: vi.fn(),
    createPermission: vi.fn(),
    deletePermission: vi.fn(),
    listActions: vi.fn(),
    createAction: vi.fn(),
    deleteAction: vi.fn(),
  },
}));

vi.mock("@/services/tenants.service", () => ({
  tenantsService: {
    list: vi.fn(),
  },
}));

const samplePermissions: RbacPermission[] = [
  {
    id: "perm-cat-read",
    key: "catalog:read",
    resource: "catalog",
    actionId: "act-read",
    actionCode: "read",
    actionName: "Lectura",
    name: "Ver catálogo",
    description: null,
    status: "ACTIVE",
    createdAt: "",
    updatedAt: "",
  },
  {
    id: "perm-sales-read",
    key: "sales:read",
    resource: "sales",
    actionId: "act-read",
    actionCode: "read",
    actionName: "Lectura",
    name: "Ver ventas",
    description: null,
    status: "ACTIVE",
    createdAt: "",
    updatedAt: "",
  },
];

const sampleActions: RbacAction[] = [
  {
    id: "act-read",
    code: "read",
    name: "Lectura",
    description: null,
    status: "ACTIVE",
    createdAt: "",
    updatedAt: "",
  },
];

const customRole: RbacRole = {
  id: "role-custom-1",
  key: "tenant:t1:CAJERO",
  code: "CAJERO",
  name: "Cajero",
  description: "Opera ventas diarias",
  scope: "TENANT",
  tenantId: "t1",
  status: "ACTIVE",
  isSystem: false,
  permissions: [samplePermissions[1]],
  createdAt: "",
  updatedAt: "",
};

describe("RolesWorkspace", () => {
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
        permissions: ["catalog:read", "sales:read"],
      },
      permissions: ["catalog:read", "sales:read"],
      signIn: vi.fn(),
      signOut: vi.fn(),
      refreshSession: vi.fn(),
      hasPermission: vi.fn(() => true),
    });

    vi.mocked(rbacService.listRoles).mockResolvedValue([customRole]);
    vi.mocked(rbacService.listPermissions).mockResolvedValue(samplePermissions);
    vi.mocked(rbacService.listActions).mockResolvedValue(sampleActions);
    vi.mocked(tenantsService.list).mockResolvedValue({
      items: [],
      page: 1,
      limit: 100,
      total: 0,
    });
  });

  it("permite seleccionar un rol personalizado, actualizar su matriz de permisos y crear un rol nuevo", async () => {
    const user = userEvent.setup();

    vi.mocked(rbacService.replaceRolePermissions).mockResolvedValue({
      ...customRole,
      permissions: samplePermissions,
    });
    vi.mocked(rbacService.createRole).mockResolvedValue({
      ...customRole,
      id: "role-custom-2",
      code: "BODEGA",
      name: "Bodega",
      permissions: [samplePermissions[0]],
    });

    render(<RolesWorkspace />);

    const roleButton = await screen.findByRole("button", { name: /Cajero/i });
    await user.click(roleButton);

    // Activar permiso "Ver catálogo" y guardar matriz
    const catalogCheckbox = screen.getByRole("checkbox", {
      name: /Ver catálogo/i,
    });
    await user.click(catalogCheckbox);
    await user.click(screen.getByRole("button", { name: /Guardar permisos/i }));

    await waitFor(() => {
      expect(rbacService.replaceRolePermissions).toHaveBeenCalledWith(
        "role-custom-1",
        { permissionIds: ["perm-sales-read", "perm-cat-read"] },
        undefined,
      );
    });

    // Crear un rol personalizado nuevo
    await user.click(screen.getByRole("button", { name: /Nuevo rol/i }));
    await user.type(screen.getByLabelText("Código único"), "BODEGA");
    await user.type(screen.getByLabelText("Nombre visible"), "Bodega");
    await user.click(
      screen.getByRole("button", { name: /Crear rol personalizado/i }),
    );

    await waitFor(() => {
      expect(rbacService.createRole).toHaveBeenCalledWith({
        tenantId: "t1",
        code: "BODEGA",
        name: "Bodega",
        description: null,
        permissionIds: [],
      });
    });
  });
});
