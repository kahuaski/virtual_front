"use client";

import Link from "next/link";
import { Badge } from "@/components/atoms/badge";
import { Button } from "@/components/atoms/button";
import { Card } from "@/components/atoms/card";
import {
  BuildingIcon,
  CheckCircleIcon,
  KeyIcon,
  PlusIcon,
  RefreshIcon,
  SearchIcon,
  ShieldIcon,
  UsersIcon,
  XIcon,
} from "@/components/atoms/icons";
import { Input } from "@/components/atoms/input";
import { Label } from "@/components/atoms/label";
import { Select } from "@/components/atoms/select";
import { FormField } from "@/components/molecules/form-field";
import { KpiCard } from "@/components/molecules/kpi-card";
import { Pagination } from "@/components/molecules/pagination";
import { StateCard } from "@/components/molecules/state-card";
import {
  userRoleLabels,
  useUsersWorkspace,
} from "@/hooks/users/use-users-workspace";
import { iconBoxStyles, type BadgeVariant } from "@/lib/ui/variants";
import type { Role } from "@/types/api";

const roleBadgeVariant: Record<Role, BadgeVariant> = {
  SUPER_ADMIN: "accent",
  TENANT_ADMIN: "primary",
  TENANT_STAFF: "success",
  CUSTOMER: "neutral",
};

function formatDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) {
    return iso;
  }

  return new Intl.DateTimeFormat("es-EC", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
}

export function UsersWorkspace() {
  const {
    currentUser,
    isSuperAdmin,
    canCreateUsers,
    canManageRoles,
    tenants,
    tenantsById,
    rolesById,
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
    register,
    errors,
    isCreating,
    onCreateSubmit,
    draftRoleByUser,
    setDraftRoleForUser,
    assigningUserId,
    handleAssignRole,
    refresh,
    goToPreviousPage,
    goToNextPage,
  } = useUsersWorkspace();

  return (
    <section className="min-w-0 space-y-5 sm:space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div className="min-w-0">
          <h1 className="font-display text-2xl text-foreground sm:text-3xl lg:text-4xl">
            Usuarios y Accesos
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm leading-6 text-muted">
            Administra las cuentas del panel, crea nuevos integrantes para tu
            tenant y asigna roles base o personalizados de RBAC.
          </p>
        </div>

        <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">
          {canManageRoles ? (
            <Link
              href="/roles"
              className="inline-flex min-h-8 items-center justify-center gap-1.5 rounded-ui border border-line bg-surface px-3 py-1.5 text-xs font-semibold text-foreground shadow-low transition-colors duration-150 hover:border-primary-line hover:bg-primary-soft/40 hover:text-primary-strong"
            >
              <KeyIcon className="h-3.5 w-3.5" />
              Gestionar roles
            </Link>
          ) : null}

          <Button
            variant="outline"
            size="sm"
            onClick={refresh}
            disabled={loading}
          >
            <RefreshIcon className="h-3.5 w-3.5" />
            Actualizar
          </Button>

          {canCreateUsers ? (
            <Button
              variant={createPanelOpen ? "secondary" : "primary"}
              size="sm"
              onClick={toggleCreatePanel}
              aria-expanded={createPanelOpen}
            >
              {createPanelOpen ? (
                <>
                  <XIcon className="h-3.5 w-3.5" />
                  Cerrar formulario
                </>
              ) : (
                <>
                  <PlusIcon className="h-3.5 w-3.5" />
                  Nuevo usuario
                </>
              )}
            </Button>
          ) : null}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <KpiCard
          label="Total usuarios"
          value={stats.totalUsers}
          tone="primary"
          icon={<UsersIcon className="h-4 w-4 sm:h-5 sm:w-5" />}
        />
        <KpiCard
          label="Administradores (pág.)"
          value={stats.adminsCount}
          tone="accent"
          icon={<ShieldIcon className="h-4 w-4 sm:h-5 sm:w-5" />}
        />
        <KpiCard
          label="Staff operativo (pág.)"
          value={stats.staffCount}
          tone="success"
          icon={<CheckCircleIcon className="h-4 w-4 sm:h-5 sm:w-5" />}
        />
        <KpiCard
          label="Clientes (pág.)"
          value={stats.customersCount}
          tone="primary"
          icon={<BuildingIcon className="h-4 w-4 sm:h-5 sm:w-5" />}
        />
      </div>

      {canCreateUsers && createPanelOpen ? (
        <Card tone="primary" padding="md">
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-line pb-4">
            <div>
              <p className="text-[11px] font-semibold tracking-wider text-primary-strong uppercase">
                Alta de cuenta
              </p>
              <h2 className="mt-0.5 font-display text-xl text-foreground sm:text-2xl">
                Registrar nuevo usuario
              </h2>
              <p className="mt-1 text-xs leading-5 text-muted">
                {isSuperAdmin
                  ? "Como Super Admin puedes asignar usuarios a cualquier tenant activo y elegir rol base o rol RBAC personalizado."
                  : "Los nuevos usuarios se vinculan automáticamente a tu tenant con rol Staff o Cliente."}
              </p>
            </div>
            <Badge variant="primary" size="sm">
              POST /api/v0/users
            </Badge>
          </div>

          <form
            onSubmit={onCreateSubmit}
            noValidate
            className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3"
          >
            <FormField
              id="create-user-email"
              label="Correo electrónico"
              type="email"
              placeholder="operador@empresa.com"
              autoComplete="email"
              error={errors.email?.message}
              {...register("email")}
            />

            <FormField
              id="create-user-password"
              label="Contraseña inicial"
              type="password"
              placeholder="Mínimo 8 caracteres"
              autoComplete="new-password"
              error={errors.password?.message}
              {...register("password")}
            />

            <div>
              <Label htmlFor="create-user-role">Rol base</Label>
              <Select
                id="create-user-role"
                aria-invalid={Boolean(errors.role)}
                className="mt-2"
                {...register("role")}
              >
                {assignableBaseRoles.map((roleOption) => (
                  <option key={roleOption} value={roleOption}>
                    {userRoleLabels[roleOption]} ({roleOption})
                  </option>
                ))}
              </Select>
              {errors.role?.message ? (
                <p className="mt-2 text-sm font-medium text-danger">
                  {errors.role.message}
                </p>
              ) : null}
            </div>

            <div>
              <Label htmlFor="create-user-tenant">Tenant</Label>
              {isSuperAdmin ? (
                tenants.length > 0 ? (
                  <Select
                    id="create-user-tenant"
                    aria-invalid={Boolean(errors.tenantId)}
                    className="mt-2"
                    {...register("tenantId")}
                  >
                    <option value="">Selecciona un tenant…</option>
                    {tenants.map((tenant) => (
                      <option key={tenant.id} value={tenant.id}>
                        {tenant.name} ({tenant.slug})
                      </option>
                    ))}
                  </Select>
                ) : (
                  <Input
                    id="create-user-tenant"
                    placeholder="ID del tenant"
                    aria-invalid={Boolean(errors.tenantId)}
                    className="mt-2"
                    {...register("tenantId")}
                  />
                )
              ) : (
                <Input
                  id="create-user-tenant"
                  readOnly
                  className="mt-2 bg-primary-soft/30 text-muted"
                  {...register("tenantId")}
                />
              )}
              {errors.tenantId?.message ? (
                <p className="mt-2 text-sm font-medium text-danger">
                  {errors.tenantId.message}
                </p>
              ) : null}
            </div>

            {canManageRoles ? (
              <div className="sm:col-span-2 lg:col-span-2">
                <Label htmlFor="create-user-role-id">
                  Rol RBAC específico (opcional)
                </Label>
                <Select
                  id="create-user-role-id"
                  className="mt-2"
                  {...register("roleId")}
                >
                  <option value="">
                    Usar permisos por defecto del rol base
                  </option>
                  {createRoleOptions.map((rbacRole) => (
                    <option key={rbacRole.id} value={rbacRole.id}>
                      {rbacRole.name} ({rbacRole.code} ·{" "}
                      {rbacRole.isSystem ? "Sistema" : "Personalizado"} ·{" "}
                      {rbacRole.permissions.length} permisos)
                    </option>
                  ))}
                </Select>
              </div>
            ) : null}

            <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-line pt-4 sm:col-span-2 lg:col-span-3">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={toggleCreatePanel}
              >
                Cancelar
              </Button>
              <Button
                type="submit"
                variant="primary"
                size="sm"
                disabled={isCreating}
              >
                <PlusIcon className="h-3.5 w-3.5" />
                {isCreating ? "Creando usuario…" : "Crear usuario"}
              </Button>
            </div>
          </form>
        </Card>
      ) : null}

      <Card padding="sm">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="relative flex-1">
            <SearchIcon className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted" />
            <Input
              tone="default"
              controlSize="sm"
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Buscar por email, rol o tenant…"
              aria-label="Buscar usuarios"
              className="pl-9"
            />
          </div>

          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <Select
              tone="default"
              controlSize="sm"
              aria-label="Filtrar por rol"
              value={roleFilter}
              onChange={(event) =>
                setRoleFilter(event.target.value as Role | "ALL")
              }
              className="w-full sm:w-44"
            >
              <option value="ALL">Todos los roles</option>
              <option value="SUPER_ADMIN">Super Admin</option>
              <option value="TENANT_ADMIN">Admin Tenant</option>
              <option value="TENANT_STAFF">Staff Tenant</option>
              <option value="CUSTOMER">Cliente</option>
            </Select>

            {isSuperAdmin && tenants.length > 0 ? (
              <Select
                tone="default"
                controlSize="sm"
                aria-label="Filtrar usuarios por tenant"
                value={tenantFilter}
                onChange={(event) => setTenantFilter(event.target.value)}
                className="w-full sm:w-48"
              >
                <option value="">Todos los tenants</option>
                {tenants.map((tenant) => (
                  <option key={tenant.id} value={tenant.id}>
                    {tenant.name}
                  </option>
                ))}
              </Select>
            ) : null}
          </div>
        </div>
      </Card>

      {error ? (
        <StateCard
          tone="danger"
          title="No se pudieron cargar los usuarios"
          message={error}
          role="alert"
        />
      ) : loading ? (
        <StateCard
          tone="primary"
          title="Cargando directorio de usuarios"
          message="Consultando cuentas registradas en /api/v0/users…"
        />
      ) : filteredItems.length === 0 ? (
        <StateCard
          tone="default"
          title="Sin usuarios coincidentes"
          message="Ajusta la búsqueda o crea el primer usuario para este tenant."
        />
      ) : (
        <Card padding="none" className="overflow-hidden">
          <div className="divide-y divide-line">
            {filteredItems.map((item) => {
              const tenant = item.tenantId
                ? tenantsById.get(item.tenantId)
                : null;
              const assignedRbacRole = item.roleId
                ? rolesById.get(item.roleId)
                : null;
              const assignableOptions = getAssignableRbacRoles(item.tenantId);
              const isSelf = currentUser?.id === item.id;
              const canReassignRow =
                canManageRoles &&
                !isSelf &&
                item.role !== "SUPER_ADMIN" &&
                (isSuperAdmin || item.role !== "TENANT_ADMIN") &&
                assignableOptions.length > 0;
              const selectedDraftRoleId =
                draftRoleByUser[item.id] ?? item.roleId ?? "";
              const hasRoleChange =
                Boolean(selectedDraftRoleId) &&
                selectedDraftRoleId !== (item.roleId ?? "");

              return (
                <div
                  key={item.id}
                  className="flex flex-col gap-3 p-4 transition-colors duration-150 hover:bg-primary-soft/20 lg:flex-row lg:items-center lg:justify-between lg:px-5"
                >
                  <div className="flex min-w-0 items-start gap-3">
                    <span
                      aria-hidden="true"
                      className={iconBoxStyles({
                        tone:
                          item.role === "SUPER_ADMIN"
                            ? "accent"
                            : item.role === "TENANT_ADMIN"
                              ? "primary"
                              : "neutral",
                        size: "md",
                        className: "mt-0.5 text-xs font-bold",
                      })}
                    >
                      {item.email.charAt(0).toUpperCase()}
                    </span>

                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="truncate text-sm font-semibold text-foreground">
                          {item.email}
                        </p>
                        {isSelf ? (
                          <Badge variant="primary" size="sm">
                            Tu cuenta
                          </Badge>
                        ) : null}
                      </div>

                      <div className="mt-1 flex flex-wrap items-center gap-1.5 text-xs text-muted">
                        <Badge variant={roleBadgeVariant[item.role]} size="sm">
                          {userRoleLabels[item.role]}
                        </Badge>
                        {assignedRbacRole ? (
                          <Badge
                            variant={
                              assignedRbacRole.isSystem ? "neutral" : "accent"
                            }
                            size="sm"
                          >
                            RBAC: {assignedRbacRole.name}
                          </Badge>
                        ) : null}
                        <span className="truncate font-mono text-[11px]">
                          {tenant
                            ? `${tenant.name} (${tenant.slug})`
                            : (item.tenantId ?? "Global")}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>Alta {formatDate(item.createdAt)}</span>
                      </div>
                    </div>
                  </div>

                  {canReassignRow ? (
                    <div className="flex flex-col gap-2 sm:flex-row sm:items-center lg:shrink-0">
                      <Select
                        tone="default"
                        controlSize="sm"
                        aria-label={`Cambiar rol de ${item.email}`}
                        value={selectedDraftRoleId}
                        onChange={(event) =>
                          setDraftRoleForUser(item.id, event.target.value)
                        }
                        className="w-full sm:w-56"
                      >
                        <option value="">Seleccionar rol RBAC…</option>
                        {assignableOptions.map((option) => (
                          <option key={option.id} value={option.id}>
                            {option.name} ({option.code})
                          </option>
                        ))}
                      </Select>
                      <Button
                        variant="outline"
                        size="sm"
                        disabled={!hasRoleChange || assigningUserId === item.id}
                        onClick={() => handleAssignRole(item)}
                        className="w-full sm:w-auto"
                      >
                        {assigningUserId === item.id
                          ? "Aplicando…"
                          : "Asignar rol"}
                      </Button>
                    </div>
                  ) : null}
                </div>
              );
            })}
          </div>
        </Card>
      )}

      {totalPages > 1 ? (
        <Pagination
          page={page}
          totalPages={totalPages}
          onPrevious={goToPreviousPage}
          onNext={goToNextPage}
        />
      ) : null}
    </section>
  );
}
