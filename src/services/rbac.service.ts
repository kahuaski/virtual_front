import { http } from "@/lib/http/client";
import type {
  AssignUserRoleInput,
  AssignUserRoleResponse,
  CreateRbacActionInput,
  CreateRbacPermissionInput,
  CreateRbacRoleInput,
  ListRbacActionsParams,
  ListRbacPermissionsParams,
  ListRbacRolesParams,
  RbacAction,
  RbacPermission,
  RbacRole,
  ReplaceRolePermissionsInput,
  UpdateRbacActionInput,
  UpdateRbacPermissionInput,
  UpdateRbacRoleInput,
} from "@/types/api";

function tenantHeaders(tenantId?: string): Record<string, string> | undefined {
  return tenantId ? { "x-tenant-id": tenantId } : undefined;
}

export const rbacService = {
  listRoles(
    params: ListRbacRolesParams = {},
    signal?: AbortSignal,
  ): Promise<RbacRole[]> {
    return http.get<RbacRole[]>("/roles", {
      params,
      headers: tenantHeaders(params.tenantId),
      signal,
    });
  },

  getRole(roleId: string, signal?: AbortSignal): Promise<RbacRole> {
    return http.get<RbacRole>(`/roles/${encodeURIComponent(roleId)}`, {
      signal,
    });
  },

  createRole(input: CreateRbacRoleInput): Promise<RbacRole> {
    return http.post<RbacRole>("/roles", {
      body: input,
      headers: tenantHeaders(input.tenantId),
    });
  },

  updateRole(roleId: string, input: UpdateRbacRoleInput): Promise<RbacRole> {
    const { tenantId, ...body } = input;
    return http.patch<RbacRole>(`/roles/${encodeURIComponent(roleId)}`, {
      body,
      headers: tenantHeaders(tenantId),
    });
  },

  replaceRolePermissions(
    roleId: string,
    input: ReplaceRolePermissionsInput,
    tenantId?: string,
  ): Promise<RbacRole> {
    return http.put<RbacRole>(
      `/roles/${encodeURIComponent(roleId)}/permissions`,
      {
        body: input,
        headers: tenantHeaders(tenantId),
      },
    );
  },

  deleteRole(roleId: string, tenantId?: string): Promise<void> {
    return http.delete<void>(`/roles/${encodeURIComponent(roleId)}`, {
      headers: tenantHeaders(tenantId),
    });
  },

  assignUserRole(
    userId: string,
    input: AssignUserRoleInput,
    tenantId?: string,
  ): Promise<AssignUserRoleResponse> {
    return http.patch<AssignUserRoleResponse>(
      `/users/${encodeURIComponent(userId)}/role`,
      {
        body: input,
        headers: tenantHeaders(tenantId),
      },
    );
  },

  listPermissions(
    params: ListRbacPermissionsParams = {},
    signal?: AbortSignal,
  ): Promise<RbacPermission[]> {
    return http.get<RbacPermission[]>("/permissions", { params, signal });
  },

  createPermission(input: CreateRbacPermissionInput): Promise<RbacPermission> {
    return http.post<RbacPermission>("/permissions", { body: input });
  },

  updatePermission(
    permissionId: string,
    input: UpdateRbacPermissionInput,
  ): Promise<RbacPermission> {
    return http.patch<RbacPermission>(
      `/permissions/${encodeURIComponent(permissionId)}`,
      { body: input },
    );
  },

  deletePermission(permissionId: string): Promise<void> {
    return http.delete<void>(
      `/permissions/${encodeURIComponent(permissionId)}`,
    );
  },

  listActions(
    params: ListRbacActionsParams = {},
    signal?: AbortSignal,
  ): Promise<RbacAction[]> {
    return http.get<RbacAction[]>("/actions", { params, signal });
  },

  createAction(input: CreateRbacActionInput): Promise<RbacAction> {
    return http.post<RbacAction>("/actions", { body: input });
  },

  updateAction(
    actionId: string,
    input: UpdateRbacActionInput,
  ): Promise<RbacAction> {
    return http.patch<RbacAction>(`/actions/${encodeURIComponent(actionId)}`, {
      body: input,
    });
  },

  deleteAction(actionId: string): Promise<void> {
    return http.delete<void>(`/actions/${encodeURIComponent(actionId)}`);
  },
};
