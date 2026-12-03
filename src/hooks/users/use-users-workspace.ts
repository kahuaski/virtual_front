"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useForm, useWatch, type FieldErrors } from "react-hook-form";
import { useAuth } from "@/hooks/auth/use-auth";
import {
  reportUnexpectedError,
  showGlobalSuccess,
  showGlobalValidationAlert,
} from "@/lib/ui/alerts";
import {
  createUserSchema,
  type CreateUserFormValues,
} from "@/lib/users/create-user-schema";
import { rbacService } from "@/services/rbac.service";
import { tenantsService } from "@/services/tenants.service";
import { usersService } from "@/services/users.service";
import type { LocalRole, RbacRole, Role, Tenant, User } from "@/types/api";

const PAGE_LIMIT = 15;

export const userRoleLabels: Record<Role, string> = {
  SUPER_ADMIN: "Super Admin",
  TENANT_ADMIN: "Admin Empresa",
  TENANT_STAFF: "Staff Empresa",
  CUSTOMER: "Cliente",
};

function getValidationMessages(
  errors: FieldErrors<CreateUserFormValues>,
): string[] {
  return [
    errors.email?.message,
    errors.password?.message,
    errors.tenantId?.message,
    errors.role?.message,
    errors.roleId?.message,
  ].filter((message): message is string => Boolean(message));
}

export function useUsersWorkspace() {
  const { user, hasPermission } = useAuth();
  const isSuperAdmin = user?.role === "SUPER_ADMIN";
  const isTenantAdmin = user?.role === "TENANT_ADMIN";
  const canCreateUsers =
    isSuperAdmin || (isTenantAdmin && hasPermission("users:create"));
  const canManageRoles = isSuperAdmin || isTenantAdmin;

  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [roles, setRoles] = useState<RbacRole[]>([]);
  const [items, setItems] = useState<User[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState<Role | "ALL">("ALL");
  const [tenantFilter, setTenantFilter] = useState("");
  const [createPanelOpen, setCreatePanelOpen] = useState(false);

  const [draftRoleByUser, setDraftRoleByUser] = useState<
    Record<string, string>
  >({});
  const [assigningUserId, setAssigningUserId] = useState<string | null>(null);

  const assignableBaseRoles = useMemo<LocalRole[]>(
    () =>
      isSuperAdmin
        ? ["TENANT_ADMIN", "TENANT_STAFF", "CUSTOMER"]
        : ["TENANT_STAFF", "CUSTOMER"],
    [isSuperAdmin],
  );

  const form = useForm<CreateUserFormValues>({
    resolver: zodResolver(createUserSchema),
    defaultValues: {
      email: "",
      password: "",
      tenantId: user?.tenantId ?? "",
      role: isSuperAdmin ? "TENANT_STAFF" : "TENANT_STAFF",
      roleId: "",
    },
  });

  const watchedTenantId = useWatch({
    control: form.control,
    name: "tenantId",
  });

  useEffect(() => {
    if (!isSuperAdmin && user?.tenantId) {
      form.setValue("tenantId", user.tenantId);
    }
  }, [form, isSuperAdmin, user?.tenantId]);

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
          const currentTenantId = form.getValues("tenantId");
          if (!currentTenantId && response.items[0]?.id) {
            form.setValue("tenantId", response.items[0].id);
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
  }, [form, isSuperAdmin]);

  useEffect(() => {
    if (!canManageRoles) {
      return;
    }

    const controller = new AbortController();

    rbacService
      .listRoles({ status: "ACTIVE" }, controller.signal)
      .then((response) => {
        if (!controller.signal.aborted) {
          setRoles(response);
        }
      })
      .catch((caught: unknown) => {
        if (caught instanceof Error && caught.name === "AbortError") {
          return;
        }
        reportUnexpectedError(caught);
      });

    return () => controller.abort();
  }, [canManageRoles, reloadKey]);

  useEffect(() => {
    const controller = new AbortController();

    usersService
      .list({ page, limit: PAGE_LIMIT }, controller.signal)
      .then((response) => {
        if (!controller.signal.aborted) {
          setItems(response.items);
          setTotal(response.total);
          setError(null);
          setLoading(false);
        }
      })
      .catch((caught: unknown) => {
        if (caught instanceof Error && caught.name === "AbortError") {
          return;
        }
        reportUnexpectedError(caught);
        setError("No se pudo cargar el directorio de usuarios.");
        setLoading(false);
      });

    return () => controller.abort();
  }, [page, reloadKey]);

  const tenantsById = useMemo(() => {
    const map = new Map<string, Tenant>();
    for (const tenant of tenants) {
      map.set(tenant.id, tenant);
    }
    return map;
  }, [tenants]);

  const rolesById = useMemo(() => {
    const map = new Map<string, RbacRole>();
    for (const role of roles) {
      map.set(role.id, role);
    }
    return map;
  }, [roles]);

  const getAssignableRbacRoles = useCallback(
    (targetTenantId: string | null): RbacRole[] => {
      return roles.filter((role) => {
        if (role.status !== "ACTIVE") {
          return false;
        }

        if (role.code === "SUPER_ADMIN") {
          return false;
        }

        if (!isSuperAdmin && role.code === "TENANT_ADMIN") {
          return false;
        }

        if (role.scope === "GLOBAL") {
          return true;
        }

        return Boolean(targetTenantId && role.tenantId === targetTenantId);
      });
    },
    [isSuperAdmin, roles],
  );

  const createRoleOptions = useMemo(
    () => getAssignableRbacRoles(watchedTenantId || user?.tenantId || null),
    [getAssignableRbacRoles, user?.tenantId, watchedTenantId],
  );

  const filteredItems = useMemo(() => {
    const query = search.trim().toLowerCase();

    return items.filter((item) => {
      if (roleFilter !== "ALL" && item.role !== roleFilter) {
        return false;
      }

      if (tenantFilter && item.tenantId !== tenantFilter) {
        return false;
      }

      if (!query) {
        return true;
      }

      const tenantName = item.tenantId
        ? (tenantsById.get(item.tenantId)?.name ?? item.tenantId)
        : "global";
      const assignedRoleName = item.roleId
        ? (rolesById.get(item.roleId)?.name ?? "")
        : "";

      return (
        item.email.toLowerCase().includes(query) ||
        item.role.toLowerCase().includes(query) ||
        tenantName.toLowerCase().includes(query) ||
        assignedRoleName.toLowerCase().includes(query)
      );
    });
  }, [items, roleFilter, rolesById, search, tenantFilter, tenantsById]);

  const stats = useMemo(() => {
    const adminsCount = items.filter(
      (item) => item.role === "SUPER_ADMIN" || item.role === "TENANT_ADMIN",
    ).length;
    const staffCount = items.filter(
      (item) => item.role === "TENANT_STAFF",
    ).length;
    const customersCount = items.filter(
      (item) => item.role === "CUSTOMER",
    ).length;

    return {
      totalUsers: total,
      adminsCount,
      staffCount,
      customersCount,
    };
  }, [items, total]);

  const totalPages = Math.max(1, Math.ceil(total / PAGE_LIMIT));

  const refresh = useCallback(() => {
    setLoading(true);
    setError(null);
    setReloadKey((current) => current + 1);
  }, []);

  const toggleCreatePanel = useCallback(() => {
    setCreatePanelOpen((open) => !open);
  }, []);

  const onCreateSubmit = form.handleSubmit(
    async (values) => {
      try {
        const created = await usersService.create({
          email: values.email.trim().toLowerCase(),
          password: values.password,
          tenantId: values.tenantId.trim(),
          role: values.role,
          ...(values.roleId ? { roleId: values.roleId } : {}),
        });

        showGlobalSuccess(
          `Usuario ${created.email} creado correctamente.`,
          "Usuario registrado",
        );

        form.reset({
          email: "",
          password: "",
          tenantId: isSuperAdmin ? values.tenantId : (user?.tenantId ?? ""),
          role: "TENANT_STAFF",
          roleId: "",
        });
        setCreatePanelOpen(false);
        setPage(1);
        refresh();
      } catch (caught) {
        reportUnexpectedError(caught);
      }
    },
    (validationErrors) => {
      showGlobalValidationAlert(getValidationMessages(validationErrors));
    },
  );

  const setDraftRoleForUser = useCallback((userId: string, roleId: string) => {
    setDraftRoleByUser((prev) => ({ ...prev, [userId]: roleId }));
  }, []);

  const handleAssignRole = useCallback(
    async (targetUser: User) => {
      const nextRoleId =
        draftRoleByUser[targetUser.id] ?? targetUser.roleId ?? "";

      if (!nextRoleId) {
        showGlobalValidationAlert([
          "Selecciona un rol válido antes de aplicar el cambio.",
        ]);
        return;
      }

      if (nextRoleId === targetUser.roleId) {
        return;
      }

      setAssigningUserId(targetUser.id);

      try {
        const updated = await rbacService.assignUserRole(
          targetUser.id,
          { roleId: nextRoleId },
          isSuperAdmin ? (targetUser.tenantId ?? undefined) : undefined,
        );

        setItems((prev) =>
          prev.map((item) =>
            item.id === updated.id
              ? {
                  ...item,
                  role: updated.role,
                  roleId: updated.roleId,
                }
              : item,
          ),
        );

        const roleLabel = rolesById.get(updated.roleId)?.name ?? updated.role;
        showGlobalSuccess(
          `Rol de ${updated.email} actualizado a ${roleLabel}.`,
          "Rol actualizado",
        );
      } catch (caught) {
        reportUnexpectedError(caught);
      } finally {
        setAssigningUserId(null);
      }
    },
    [draftRoleByUser, isSuperAdmin, rolesById],
  );

  const goToPreviousPage = useCallback(() => {
    setLoading(true);
    setPage((current) => Math.max(1, current - 1));
  }, []);

  const goToNextPage = useCallback(() => {
    setLoading(true);
    setPage((current) => Math.min(totalPages, current + 1));
  }, [totalPages]);

  return {
    currentUser: user,
    isSuperAdmin,
    canCreateUsers,
    canManageRoles,
    tenants,
    tenantsById,
    roles,
    rolesById,
    items,
    filteredItems,
    loading,
    error,
    page,
    totalPages,
    stats,
    search,
    setSearch,
    roleFilter,
    setRoleFilter,
    tenantFilter,
    setTenantFilter,
    createPanelOpen,
    toggleCreatePanel,
    assignableBaseRoles,
    createRoleOptions,
    getAssignableRbacRoles,
    register: form.register,
    errors: form.formState.errors,
    isCreating: form.formState.isSubmitting,
    onCreateSubmit,
    draftRoleByUser,
    setDraftRoleForUser,
    assigningUserId,
    handleAssignRole,
    refresh,
    goToPreviousPage,
    goToNextPage,
  };
}
