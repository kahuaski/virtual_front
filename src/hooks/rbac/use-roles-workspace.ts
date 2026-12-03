"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { useAuth } from "@/hooks/auth/use-auth";
import {
  createRbacActionSchema,
  createRbacPermissionSchema,
  createRbacRoleSchema,
  type CreateRbacActionFormValues,
  type CreateRbacPermissionFormValues,
  type CreateRbacRoleFormValues,
} from "@/lib/rbac/role-schemas";
import {
  reportUnexpectedError,
  showGlobalSuccess,
  showGlobalValidationAlert,
} from "@/lib/ui/alerts";
import { rbacService } from "@/services/rbac.service";
import { tenantsService } from "@/services/tenants.service";
import type {
  RbacAction,
  RbacCatalogStatus,
  RbacPermission,
  RbacRole,
  RbacRoleScope,
  Tenant,
} from "@/types/api";

export type RolesWorkspaceTab = "roles" | "catalog";

export const rbacStatusLabels: Record<RbacCatalogStatus, string> = {
  ACTIVE: "Activo",
  INACTIVE: "Inactivo",
  DEPRECATED: "Obsoleto",
};

export interface PermissionGroup {
  resource: string;
  permissions: RbacPermission[];
}

export function groupPermissionsByResource(
  permissions: RbacPermission[],
): PermissionGroup[] {
  const groups = new Map<string, RbacPermission[]>();

  for (const permission of permissions) {
    const existing = groups.get(permission.resource) ?? [];
    existing.push(permission);
    groups.set(permission.resource, existing);
  }

  return Array.from(groups.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([resource, list]) => ({
      resource,
      permissions: [...list].sort((a, b) => a.key.localeCompare(b.key)),
    }));
}

export function useRolesWorkspace() {
  const { user, permissions: userPermissions } = useAuth();
  const isSuperAdmin = user?.role === "SUPER_ADMIN";

  const [activeTab, setActiveTab] = useState<RolesWorkspaceTab>("roles");
  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [selectedTenantId, setSelectedTenantId] = useState("");
  const [scopeFilter, setScopeFilter] = useState<RbacRoleScope | "ALL">("ALL");
  const [statusFilter, setStatusFilter] = useState<RbacCatalogStatus | "ALL">(
    "ALL",
  );
  const [search, setSearch] = useState("");

  const [roles, setRoles] = useState<RbacRole[]>([]);
  const [permissions, setPermissions] = useState<RbacPermission[]>([]);
  const [actions, setActions] = useState<RbacAction[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  const [createRoleOpen, setCreateRoleOpen] = useState(false);
  const [createPermissionIds, setCreatePermissionIds] = useState<string[]>([]);

  const [selectedRoleId, setSelectedRoleId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [editStatus, setEditStatus] = useState<RbacCatalogStatus>("ACTIVE");
  const [editPermissionIds, setEditPermissionIds] = useState<string[]>([]);
  const [savingRoleMeta, setSavingRoleMeta] = useState(false);
  const [savingRolePermissions, setSavingRolePermissions] = useState(false);
  const [deletingRoleId, setDeletingRoleId] = useState<string | null>(null);
  const [deletingCatalogId, setDeletingCatalogId] = useState<string | null>(
    null,
  );

  const createRoleForm = useForm<CreateRbacRoleFormValues>({
    resolver: zodResolver(createRbacRoleSchema),
    defaultValues: {
      tenantId: user?.tenantId ?? "",
      code: "",
      name: "",
      description: "",
    },
  });

  const createActionForm = useForm<CreateRbacActionFormValues>({
    resolver: zodResolver(createRbacActionSchema),
    defaultValues: {
      code: "",
      name: "",
      description: "",
    },
  });

  const createPermissionForm = useForm<CreateRbacPermissionFormValues>({
    resolver: zodResolver(createRbacPermissionSchema),
    defaultValues: {
      resource: "",
      actionId: "",
      name: "",
      description: "",
    },
  });

  useEffect(() => {
    if (!isSuperAdmin) {
      return;
    }

    const controller = new AbortController();

    tenantsService
      .list({ page: 1, limit: 100 })
      .then((response) => {
        if (!controller.signal.aborted) {
          setTenants(response.items);
          if (!createRoleForm.getValues("tenantId") && response.items[0]?.id) {
            createRoleForm.setValue("tenantId", response.items[0].id);
          }
        }
      })
      .catch((caught: unknown) => {
        if (caught instanceof Error && caught.name === "AbortError") {
          return;
        }
        reportUnexpectedError(caught);
      });

    return () => controller.abort();
  }, [createRoleForm, isSuperAdmin]);

  useEffect(() => {
    const controller = new AbortController();

    Promise.all([
      rbacService.listRoles(
        {
          tenantId:
            isSuperAdmin && selectedTenantId ? selectedTenantId : undefined,
          scope: scopeFilter === "ALL" ? undefined : scopeFilter,
          status: statusFilter === "ALL" ? undefined : statusFilter,
        },
        controller.signal,
      ),
      rbacService.listPermissions({}, controller.signal),
      rbacService.listActions({}, controller.signal),
    ])
      .then(([rolesRes, permissionsRes, actionsRes]) => {
        if (controller.signal.aborted) {
          return;
        }

        setRoles(rolesRes);
        setPermissions(permissionsRes);
        setActions(actionsRes);
        setError(null);
        setLoading(false);

        if (!createPermissionForm.getValues("actionId") && actionsRes[0]?.id) {
          createPermissionForm.setValue("actionId", actionsRes[0].id);
        }
      })
      .catch((caught: unknown) => {
        if (caught instanceof Error && caught.name === "AbortError") {
          return;
        }
        reportUnexpectedError(caught);
        setError(
          "No se pudo cargar la configuración RBAC de roles y permisos.",
        );
        setLoading(false);
      });

    return () => controller.abort();
  }, [
    createPermissionForm,
    isSuperAdmin,
    reloadKey,
    scopeFilter,
    selectedTenantId,
    statusFilter,
  ]);

  const tenantsById = useMemo(() => {
    const map = new Map<string, Tenant>();
    for (const tenant of tenants) {
      map.set(tenant.id, tenant);
    }
    return map;
  }, [tenants]);

  const activePermissions = useMemo(
    () => permissions.filter((permission) => permission.status === "ACTIVE"),
    [permissions],
  );

  const permissionGroups = useMemo(
    () => groupPermissionsByResource(activePermissions),
    [activePermissions],
  );

  const allPermissionGroups = useMemo(
    () => groupPermissionsByResource(permissions),
    [permissions],
  );

  const allowedPermissionKeys = useMemo(
    () => new Set<string>(userPermissions),
    [userPermissions],
  );

  const canAssignPermission = useCallback(
    (permissionKey: string) =>
      isSuperAdmin || allowedPermissionKeys.has(permissionKey),
    [allowedPermissionKeys, isSuperAdmin],
  );

  const filteredRoles = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) {
      return roles;
    }

    return roles.filter(
      (role) =>
        role.name.toLowerCase().includes(query) ||
        role.code.toLowerCase().includes(query) ||
        (role.description ?? "").toLowerCase().includes(query),
    );
  }, [roles, search]);

  const selectedRole = useMemo(
    () => roles.find((role) => role.id === selectedRoleId) ?? null,
    [roles, selectedRoleId],
  );

  const selectRole = useCallback((role: RbacRole) => {
    setSelectedRoleId(role.id);
    setEditName(role.name);
    setEditDescription(role.description ?? "");
    setEditStatus(role.status);
    setEditPermissionIds(role.permissions.map((permission) => permission.id));
  }, []);

  const clearSelection = useCallback(() => {
    setSelectedRoleId(null);
  }, []);

  const stats = useMemo(() => {
    const systemCount = roles.filter((role) => role.isSystem).length;
    const customCount = roles.filter((role) => !role.isSystem).length;

    return {
      totalRoles: roles.length,
      systemCount,
      customCount,
      activePermissionsCount: activePermissions.length,
    };
  }, [activePermissions.length, roles]);

  const refresh = useCallback(() => {
    setLoading(true);
    setError(null);
    setReloadKey((current) => current + 1);
  }, []);

  const toggleCreateRolePanel = useCallback(() => {
    setCreateRoleOpen((open) => !open);
  }, []);

  const toggleCreatePermission = useCallback((permissionId: string) => {
    setCreatePermissionIds((prev) =>
      prev.includes(permissionId)
        ? prev.filter((id) => id !== permissionId)
        : [...prev, permissionId],
    );
  }, []);

  const toggleEditPermission = useCallback((permissionId: string) => {
    setEditPermissionIds((prev) =>
      prev.includes(permissionId)
        ? prev.filter((id) => id !== permissionId)
        : [...prev, permissionId],
    );
  }, []);

  const onCreateRoleSubmit = createRoleForm.handleSubmit(
    async (values) => {
      const targetTenantId = isSuperAdmin
        ? values.tenantId?.trim() || selectedTenantId || undefined
        : (user?.tenantId ?? undefined);

      if (isSuperAdmin && !targetTenantId) {
        showGlobalValidationAlert([
          "Como Super Admin debes seleccionar la empresa dueña del rol personalizado.",
        ]);
        return;
      }

      try {
        const created = await rbacService.createRole({
          ...(targetTenantId ? { tenantId: targetTenantId } : {}),
          code: values.code.trim(),
          name: values.name.trim(),
          description: values.description?.trim() || null,
          permissionIds: createPermissionIds,
        });

        showGlobalSuccess(
          `Rol "${created.name}" (${created.code}) creado correctamente.`,
          "Rol creado",
        );

        createRoleForm.reset({
          tenantId: targetTenantId ?? "",
          code: "",
          name: "",
          description: "",
        });
        setCreatePermissionIds([]);
        setCreateRoleOpen(false);
        selectRole(created);
        refresh();
      } catch (caught) {
        reportUnexpectedError(caught);
      }
    },
    (validationErrors) => {
      showGlobalValidationAlert(
        [
          validationErrors.code?.message,
          validationErrors.name?.message,
          validationErrors.description?.message,
          validationErrors.tenantId?.message,
        ].filter((message): message is string => Boolean(message)),
      );
    },
  );

  const handleSaveRoleMeta = useCallback(async () => {
    if (!selectedRole || selectedRole.isSystem) {
      return;
    }

    const trimmedName = editName.trim();
    if (!trimmedName) {
      showGlobalValidationAlert(["El nombre del rol no puede quedar vacío."]);
      return;
    }

    setSavingRoleMeta(true);

    try {
      const updated = await rbacService.updateRole(selectedRole.id, {
        tenantId: isSuperAdmin
          ? (selectedRole.tenantId ?? undefined)
          : undefined,
        name: trimmedName,
        description: editDescription.trim() || null,
        status: editStatus,
      });

      setRoles((prev) =>
        prev.map((role) => (role.id === updated.id ? updated : role)),
      );
      showGlobalSuccess(
        `Metadatos del rol "${updated.name}" guardados.`,
        "Rol actualizado",
      );
    } catch (caught) {
      reportUnexpectedError(caught);
    } finally {
      setSavingRoleMeta(false);
    }
  }, [editDescription, editName, editStatus, isSuperAdmin, selectedRole]);

  const handleSaveRolePermissions = useCallback(async () => {
    if (!selectedRole || selectedRole.isSystem) {
      return;
    }

    setSavingRolePermissions(true);

    try {
      const updated = await rbacService.replaceRolePermissions(
        selectedRole.id,
        { permissionIds: editPermissionIds },
        isSuperAdmin ? (selectedRole.tenantId ?? undefined) : undefined,
      );

      setRoles((prev) =>
        prev.map((role) => (role.id === updated.id ? updated : role)),
      );
      setEditPermissionIds(updated.permissions.map((perm) => perm.id));
      showGlobalSuccess(
        `Permisos actualizados para "${updated.name}" (${updated.permissions.length} activos).`,
        "Matriz guardada",
      );
    } catch (caught) {
      reportUnexpectedError(caught);
    } finally {
      setSavingRolePermissions(false);
    }
  }, [editPermissionIds, isSuperAdmin, selectedRole]);

  const handleDeleteRole = useCallback(
    async (role: RbacRole) => {
      if (role.isSystem) {
        return;
      }

      setDeletingRoleId(role.id);

      try {
        await rbacService.deleteRole(
          role.id,
          isSuperAdmin ? (role.tenantId ?? undefined) : undefined,
        );

        setRoles((prev) => prev.filter((item) => item.id !== role.id));
        if (selectedRoleId === role.id) {
          setSelectedRoleId(null);
        }
        showGlobalSuccess(
          `Rol "${role.name}" eliminado correctamente.`,
          "Rol eliminado",
        );
      } catch (caught) {
        reportUnexpectedError(caught);
      } finally {
        setDeletingRoleId(null);
      }
    },
    [isSuperAdmin, selectedRoleId],
  );

  const onCreateActionSubmit = createActionForm.handleSubmit(
    async (values) => {
      if (!isSuperAdmin) {
        return;
      }

      try {
        const created = await rbacService.createAction({
          code: values.code.trim(),
          name: values.name.trim(),
          description: values.description?.trim() || null,
        });

        setActions((prev) => [...prev, created]);
        createActionForm.reset({ code: "", name: "", description: "" });
        showGlobalSuccess(
          `Acción "${created.code}" registrada en el catálogo global.`,
          "Acción creada",
        );
      } catch (caught) {
        reportUnexpectedError(caught);
      }
    },
    (validationErrors) => {
      showGlobalValidationAlert(
        [
          validationErrors.code?.message,
          validationErrors.name?.message,
          validationErrors.description?.message,
        ].filter((message): message is string => Boolean(message)),
      );
    },
  );

  const onCreatePermissionSubmit = createPermissionForm.handleSubmit(
    async (values) => {
      if (!isSuperAdmin) {
        return;
      }

      try {
        const created = await rbacService.createPermission({
          resource: values.resource.trim(),
          actionId: values.actionId,
          name: values.name.trim(),
          description: values.description?.trim() || null,
        });

        setPermissions((prev) => [...prev, created]);
        createPermissionForm.reset({
          resource: "",
          actionId: values.actionId,
          name: "",
          description: "",
        });
        showGlobalSuccess(
          `Permiso "${created.key}" registrado en el catálogo global.`,
          "Permiso creado",
        );
      } catch (caught) {
        reportUnexpectedError(caught);
      }
    },
    (validationErrors) => {
      showGlobalValidationAlert(
        [
          validationErrors.resource?.message,
          validationErrors.actionId?.message,
          validationErrors.name?.message,
          validationErrors.description?.message,
        ].filter((message): message is string => Boolean(message)),
      );
    },
  );

  const handleDeleteAction = useCallback(
    async (action: RbacAction) => {
      if (!isSuperAdmin) {
        return;
      }

      setDeletingCatalogId(action.id);
      try {
        await rbacService.deleteAction(action.id);
        setActions((prev) => prev.filter((item) => item.id !== action.id));
        showGlobalSuccess(
          `Acción "${action.code}" eliminada.`,
          "Acción eliminada",
        );
      } catch (caught) {
        reportUnexpectedError(caught);
      } finally {
        setDeletingCatalogId(null);
      }
    },
    [isSuperAdmin],
  );

  const handleDeletePermission = useCallback(
    async (permission: RbacPermission) => {
      if (!isSuperAdmin) {
        return;
      }

      setDeletingCatalogId(permission.id);
      try {
        await rbacService.deletePermission(permission.id);
        setPermissions((prev) =>
          prev.filter((item) => item.id !== permission.id),
        );
        showGlobalSuccess(
          `Permiso "${permission.key}" eliminado.`,
          "Permiso eliminado",
        );
      } catch (caught) {
        reportUnexpectedError(caught);
      } finally {
        setDeletingCatalogId(null);
      }
    },
    [isSuperAdmin],
  );

  return {
    isSuperAdmin,
    activeTab,
    setActiveTab,
    tenants,
    tenantsById,
    selectedTenantId,
    setSelectedTenantId,
    scopeFilter,
    setScopeFilter,
    statusFilter,
    setStatusFilter,
    search,
    setSearch,
    roles,
    filteredRoles,
    permissions,
    actions,
    permissionGroups,
    allPermissionGroups,
    loading,
    error,
    stats,
    canAssignPermission,
    createRoleOpen,
    toggleCreateRolePanel,
    createRoleForm,
    createPermissionIds,
    toggleCreatePermission,
    onCreateRoleSubmit,
    selectedRole,
    selectRole,
    clearSelection,
    editName,
    setEditName,
    editDescription,
    setEditDescription,
    editStatus,
    setEditStatus,
    editPermissionIds,
    toggleEditPermission,
    savingRoleMeta,
    savingRolePermissions,
    deletingRoleId,
    handleSaveRoleMeta,
    handleSaveRolePermissions,
    handleDeleteRole,
    createActionForm,
    onCreateActionSubmit,
    createPermissionForm,
    onCreatePermissionSubmit,
    deletingCatalogId,
    handleDeleteAction,
    handleDeletePermission,
    refresh,
  };
}
