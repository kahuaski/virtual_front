"use client";

import Link from "next/link";
import { Badge } from "@/components/atoms/badge";
import { Button } from "@/components/atoms/button";
import { Card } from "@/components/atoms/card";
import {
  CheckCircleIcon,
  KeyIcon,
  PlusIcon,
  RefreshIcon,
  SearchIcon,
  ShieldIcon,
  SparklesIcon,
  TrashIcon,
  UsersIcon,
  XIcon,
} from "@/components/atoms/icons";
import { Input } from "@/components/atoms/input";
import { Label } from "@/components/atoms/label";
import { Select } from "@/components/atoms/select";
import { Textarea } from "@/components/atoms/textarea";
import { FormField } from "@/components/molecules/form-field";
import { KpiCard } from "@/components/molecules/kpi-card";
import { StateCard } from "@/components/molecules/state-card";
import {
  rbacStatusLabels,
  useRolesWorkspace,
} from "@/hooks/rbac/use-roles-workspace";
import { cn } from "@/lib/ui/cn";
import {
  iconBoxStyles,
  labelStyles,
  surfacePanelStyles,
  type BadgeVariant,
} from "@/lib/ui/variants";
import type { RbacCatalogStatus, RbacRoleScope } from "@/types/api";

const statusBadgeVariant: Record<RbacCatalogStatus, BadgeVariant> = {
  ACTIVE: "success",
  INACTIVE: "neutral",
  DEPRECATED: "danger",
};

export function RolesWorkspace() {
  const {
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
    filteredRoles,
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
  } = useRolesWorkspace();

  return (
    <section className="min-w-0 space-y-5 sm:space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div className="min-w-0">
          <h1 className="font-display text-2xl text-foreground sm:text-3xl lg:text-4xl">
            Roles, Permisos y RBAC
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm leading-6 text-muted">
            Crea roles personalizados por tenant, ajusta su matriz de permisos
            efectivos y consulta el catálogo global de permisos y acciones.
          </p>
        </div>

        <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">
          <Link
            href="/users"
            className="inline-flex min-h-8 items-center justify-center gap-1.5 rounded-ui border border-line bg-surface px-3 py-1.5 text-xs font-semibold text-foreground shadow-low transition-colors duration-150 hover:border-primary-line hover:bg-primary-soft/40 hover:text-primary-strong"
          >
            <UsersIcon className="h-3.5 w-3.5" />
            Ir a usuarios
          </Link>

          <Button
            variant="outline"
            size="sm"
            onClick={refresh}
            disabled={loading}
          >
            <RefreshIcon className="h-3.5 w-3.5" />
            Actualizar
          </Button>

          {activeTab === "roles" ? (
            <Button
              variant={createRoleOpen ? "secondary" : "primary"}
              size="sm"
              onClick={toggleCreateRolePanel}
              aria-expanded={createRoleOpen}
            >
              {createRoleOpen ? (
                <>
                  <XIcon className="h-3.5 w-3.5" />
                  Cerrar formulario
                </>
              ) : (
                <>
                  <PlusIcon className="h-3.5 w-3.5" />
                  Nuevo rol
                </>
              )}
            </Button>
          ) : null}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <KpiCard
          label="Roles totales"
          value={stats.totalRoles}
          tone="primary"
          icon={<KeyIcon className="h-4 w-4 sm:h-5 sm:w-5" />}
        />
        <KpiCard
          label="Roles de sistema"
          value={stats.systemCount}
          tone="accent"
          icon={<ShieldIcon className="h-4 w-4 sm:h-5 sm:w-5" />}
        />
        <KpiCard
          label="Personalizados"
          value={stats.customCount}
          tone="success"
          icon={<SparklesIcon className="h-4 w-4 sm:h-5 sm:w-5" />}
        />
        <KpiCard
          label="Permisos activos"
          value={stats.activePermissionsCount}
          tone="primary"
          icon={<CheckCircleIcon className="h-4 w-4 sm:h-5 sm:w-5" />}
        />
      </div>

      <div
        role="tablist"
        aria-label="Secciones de seguridad RBAC"
        className="flex flex-wrap gap-2 border-b border-line pb-3"
      >
        <Button
          role="tab"
          aria-selected={activeTab === "roles"}
          variant={activeTab === "roles" ? "primary" : "outline"}
          size="sm"
          onClick={() => setActiveTab("roles")}
        >
          <KeyIcon className="h-3.5 w-3.5" />
          Roles y matriz de permisos
        </Button>
        <Button
          role="tab"
          aria-selected={activeTab === "catalog"}
          variant={activeTab === "catalog" ? "primary" : "outline"}
          size="sm"
          onClick={() => setActiveTab("catalog")}
        >
          <ShieldIcon className="h-3.5 w-3.5" />
          Catálogo de permisos y acciones
        </Button>
      </div>

      {error ? (
        <StateCard
          tone="danger"
          title="No se pudo cargar RBAC"
          message={error}
          role="alert"
        />
      ) : loading ? (
        <StateCard
          tone="primary"
          title="Sincronizando catálogo RBAC"
          message="Consultando /api/v0/roles, /permissions y /actions…"
        />
      ) : activeTab === "roles" ? (
        <div className="space-y-5">
          {createRoleOpen ? (
            <Card tone="primary" padding="md">
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-line pb-4">
                <div>
                  <p className="text-[11px] font-semibold tracking-wider text-primary-strong uppercase">
                    Nuevo rol personalizado
                  </p>
                  <h2 className="mt-0.5 font-display text-xl text-foreground sm:text-2xl">
                    Definir rol de tenant
                  </h2>
                  <p className="mt-1 text-xs leading-5 text-muted">
                    Selecciona los permisos iniciales del rol. La API valida que
                    no excedas tus propios privilegios.
                  </p>
                </div>
                <Badge variant="primary" size="sm">
                  POST /api/v0/roles
                </Badge>
              </div>

              <form
                onSubmit={onCreateRoleSubmit}
                noValidate
                className="mt-5 space-y-5"
              >
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  <FormField
                    id="create-role-code"
                    label="Código único"
                    placeholder="BODEGA_SUPERVISOR"
                    error={createRoleForm.formState.errors.code?.message}
                    {...createRoleForm.register("code")}
                  />

                  <FormField
                    id="create-role-name"
                    label="Nombre visible"
                    placeholder="Supervisor de Bodega"
                    error={createRoleForm.formState.errors.name?.message}
                    {...createRoleForm.register("name")}
                  />

                  {isSuperAdmin ? (
                    <div>
                      <Label htmlFor="create-role-tenant">Tenant dueño</Label>
                      {tenants.length > 0 ? (
                        <Select
                          id="create-role-tenant"
                          className="mt-2"
                          {...createRoleForm.register("tenantId")}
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
                          id="create-role-tenant"
                          placeholder="ID del tenant"
                          className="mt-2"
                          {...createRoleForm.register("tenantId")}
                        />
                      )}
                    </div>
                  ) : null}

                  <div className="sm:col-span-2 lg:col-span-3">
                    <Label htmlFor="create-role-description">
                      Descripción (opcional)
                    </Label>
                    <Textarea
                      id="create-role-description"
                      rows={2}
                      placeholder="Responsabilidades operativas y alcance del rol…"
                      className="mt-2"
                      {...createRoleForm.register("description")}
                    />
                  </div>
                </div>

                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className={labelStyles()}>
                      Permisos iniciales ({createPermissionIds.length}{" "}
                      seleccionados)
                    </p>
                    {!isSuperAdmin ? (
                      <span className="text-[11px] text-muted">
                        Solo puedes asignar permisos que ya posees
                      </span>
                    ) : null}
                  </div>

                  <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
                    {permissionGroups.map((group) => (
                      <div
                        key={group.resource}
                        className={surfacePanelStyles({
                          tone: "tinted",
                          className: "p-3.5",
                        })}
                      >
                        <p className="font-mono text-xs font-bold text-primary-strong uppercase">
                          {group.resource}
                        </p>
                        <div className="mt-2.5 space-y-2">
                          {group.permissions.map((permission) => {
                            const allowed = canAssignPermission(permission.key);
                            const checked = createPermissionIds.includes(
                              permission.id,
                            );

                            return (
                              <label
                                key={permission.id}
                                className={cn(
                                  "flex items-start gap-2.5 rounded-ui border px-2.5 py-2 text-xs transition-colors duration-150",
                                  checked
                                    ? "border-primary bg-surface text-foreground"
                                    : "border-transparent bg-surface/70 text-muted hover:border-line",
                                  !allowed && "cursor-not-allowed opacity-50",
                                )}
                              >
                                <input
                                  type="checkbox"
                                  checked={checked}
                                  disabled={!allowed}
                                  onChange={() =>
                                    toggleCreatePermission(permission.id)
                                  }
                                  className="mt-0.5 h-4 w-4 accent-primary"
                                />
                                <span className="min-w-0">
                                  <span className="block font-semibold text-foreground">
                                    {permission.name}
                                  </span>
                                  <span className="block truncate font-mono text-[11px] text-muted">
                                    {permission.key}
                                  </span>
                                </span>
                              </label>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-line pt-4">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={toggleCreateRolePanel}
                  >
                    Cancelar
                  </Button>
                  <Button
                    type="submit"
                    variant="primary"
                    size="sm"
                    disabled={createRoleForm.formState.isSubmitting}
                  >
                    <PlusIcon className="h-3.5 w-3.5" />
                    {createRoleForm.formState.isSubmitting
                      ? "Creando rol…"
                      : "Crear rol personalizado"}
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
                  placeholder="Buscar por nombre, código o descripción…"
                  aria-label="Buscar roles"
                  className="pl-9"
                />
              </div>

              <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                {isSuperAdmin && tenants.length > 0 ? (
                  <Select
                    tone="default"
                    controlSize="sm"
                    aria-label="Filtrar roles por tenant"
                    value={selectedTenantId}
                    onChange={(event) =>
                      setSelectedTenantId(event.target.value)
                    }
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

                <Select
                  tone="default"
                  controlSize="sm"
                  aria-label="Filtrar por alcance"
                  value={scopeFilter}
                  onChange={(event) =>
                    setScopeFilter(event.target.value as RbacRoleScope | "ALL")
                  }
                  className="w-full sm:w-36"
                >
                  <option value="ALL">Todo alcance</option>
                  <option value="GLOBAL">Global</option>
                  <option value="TENANT">Tenant</option>
                </Select>

                <Select
                  tone="default"
                  controlSize="sm"
                  aria-label="Filtrar por estado"
                  value={statusFilter}
                  onChange={(event) =>
                    setStatusFilter(
                      event.target.value as RbacCatalogStatus | "ALL",
                    )
                  }
                  className="w-full sm:w-36"
                >
                  <option value="ALL">Todo estado</option>
                  <option value="ACTIVE">Activos</option>
                  <option value="INACTIVE">Inactivos</option>
                  <option value="DEPRECATED">Obsoletos</option>
                </Select>
              </div>
            </div>
          </Card>

          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
            <div className="space-y-2.5 lg:col-span-5">
              {filteredRoles.length === 0 ? (
                <StateCard
                  tone="default"
                  title="Sin roles registrados"
                  message="Ajusta los filtros o crea el primer rol personalizado."
                />
              ) : (
                filteredRoles.map((role) => {
                  const isSelected = selectedRole?.id === role.id;
                  const tenant = role.tenantId
                    ? tenantsById.get(role.tenantId)
                    : null;

                  return (
                    <button
                      key={role.id}
                      type="button"
                      onClick={() => selectRole(role)}
                      aria-pressed={isSelected}
                      className={cn(
                        "w-full rounded-ui border p-4 text-left transition-[border-color,background-color] duration-150",
                        isSelected
                          ? "border-primary bg-primary-soft/40 shadow-low"
                          : "border-line bg-surface shadow-low hover:border-primary-line hover:bg-primary-soft/20",
                      )}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex min-w-0 items-center gap-2.5">
                          <span
                            aria-hidden="true"
                            className={iconBoxStyles({
                              tone: role.isSystem ? "accent" : "primary",
                              size: "sm",
                            })}
                          >
                            {role.isSystem ? (
                              <ShieldIcon className="h-4 w-4" />
                            ) : (
                              <KeyIcon className="h-4 w-4" />
                            )}
                          </span>
                          <div className="min-w-0">
                            <p className="truncate text-sm font-bold text-foreground">
                              {role.name}
                            </p>
                            <p className="truncate font-mono text-[11px] text-muted">
                              {role.code}
                            </p>
                          </div>
                        </div>

                        <Badge
                          variant={statusBadgeVariant[role.status]}
                          size="sm"
                        >
                          {rbacStatusLabels[role.status]}
                        </Badge>
                      </div>

                      {role.description ? (
                        <p className="mt-2 line-clamp-2 text-xs leading-5 text-muted">
                          {role.description}
                        </p>
                      ) : null}

                      <div className="mt-3 flex flex-wrap items-center gap-1.5">
                        <Badge
                          variant={role.isSystem ? "neutral" : "primary"}
                          size="sm"
                        >
                          {role.isSystem ? "Sistema" : "Personalizado"}
                        </Badge>
                        <Badge variant="neutral" size="sm">
                          {role.permissions.length} permisos
                        </Badge>
                        {tenant ? (
                          <span className="truncate font-mono text-[11px] text-muted">
                            · {tenant.name}
                          </span>
                        ) : role.scope === "GLOBAL" ? (
                          <span className="font-mono text-[11px] text-muted">
                            · Global
                          </span>
                        ) : null}
                      </div>
                    </button>
                  );
                })
              )}
            </div>

            <div className="lg:col-span-7">
              {!selectedRole ? (
                <StateCard
                  tone="default"
                  title="Selecciona un rol"
                  message="Haz clic en cualquier rol de la lista para auditar o editar su matriz de permisos."
                />
              ) : (
                <Card padding="md" className="space-y-5">
                  <div className="flex flex-wrap items-start justify-between gap-3 border-b border-line pb-4">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="font-display text-2xl text-foreground">
                          {selectedRole.name}
                        </h2>
                        <Badge
                          variant={selectedRole.isSystem ? "accent" : "primary"}
                          size="sm"
                        >
                          {selectedRole.isSystem
                            ? "Rol de sistema (solo lectura)"
                            : "Personalizado"}
                        </Badge>
                      </div>
                      <p className="mt-1 font-mono text-xs text-muted">
                        {selectedRole.code} · {selectedRole.scope}
                        {selectedRole.tenantId
                          ? ` · Tenant ${tenantsById.get(selectedRole.tenantId)?.name ?? selectedRole.tenantId}`
                          : ""}
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      {!selectedRole.isSystem ? (
                        <Button
                          variant="outline"
                          size="sm"
                          disabled={deletingRoleId === selectedRole.id}
                          onClick={() => handleDeleteRole(selectedRole)}
                          className="border-danger/40 text-danger hover:border-danger hover:bg-danger/10 hover:text-danger"
                        >
                          <TrashIcon className="h-3.5 w-3.5" />
                          {deletingRoleId === selectedRole.id
                            ? "Eliminando…"
                            : "Eliminar"}
                        </Button>
                      ) : null}
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={clearSelection}
                        aria-label="Cerrar detalle del rol"
                      >
                        <XIcon className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>

                  {!selectedRole.isSystem ? (
                    <div className="space-y-4 border-b border-line pb-5">
                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <div>
                          <Label htmlFor="edit-role-name">Nombre del rol</Label>
                          <Input
                            id="edit-role-name"
                            value={editName}
                            onChange={(event) =>
                              setEditName(event.target.value)
                            }
                            className="mt-1.5"
                          />
                        </div>
                        <div>
                          <Label htmlFor="edit-role-status">Estado</Label>
                          <Select
                            id="edit-role-status"
                            value={editStatus}
                            onChange={(event) =>
                              setEditStatus(
                                event.target.value as RbacCatalogStatus,
                              )
                            }
                            className="mt-1.5"
                          >
                            <option value="ACTIVE">Activo</option>
                            <option value="INACTIVE">Inactivo</option>
                            <option value="DEPRECATED">Obsoleto</option>
                          </Select>
                        </div>
                        <div className="sm:col-span-2">
                          <Label htmlFor="edit-role-description">
                            Descripción
                          </Label>
                          <Textarea
                            id="edit-role-description"
                            rows={2}
                            value={editDescription}
                            onChange={(event) =>
                              setEditDescription(event.target.value)
                            }
                            className="mt-1.5"
                          />
                        </div>
                      </div>

                      <div className="flex justify-end">
                        <Button
                          variant="secondary"
                          size="sm"
                          disabled={savingRoleMeta}
                          onClick={handleSaveRoleMeta}
                        >
                          {savingRoleMeta
                            ? "Guardando cambios…"
                            : "Guardar metadatos"}
                        </Button>
                      </div>
                    </div>
                  ) : null}

                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <h3 className="text-sm font-bold text-foreground">
                          Matriz de permisos ({editPermissionIds.length})
                        </h3>
                        <p className="text-xs text-muted">
                          {selectedRole.isSystem
                            ? "Los permisos de los roles base del sistema son administrados por la plataforma."
                            : "Activa o desactiva permisos granulares y guarda con PUT /roles/:id/permissions."}
                        </p>
                      </div>

                      {!selectedRole.isSystem ? (
                        <Button
                          variant="primary"
                          size="sm"
                          disabled={savingRolePermissions}
                          onClick={handleSaveRolePermissions}
                        >
                          <CheckCircleIcon className="h-3.5 w-3.5" />
                          {savingRolePermissions
                            ? "Guardando matriz…"
                            : "Guardar permisos"}
                        </Button>
                      ) : null}
                    </div>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      {permissionGroups.map((group) => (
                        <div
                          key={group.resource}
                          className={surfacePanelStyles({
                            tone: "tinted",
                            className: "p-3.5",
                          })}
                        >
                          <p className="font-mono text-xs font-bold text-primary-strong uppercase">
                            {group.resource}
                          </p>
                          <div className="mt-2.5 space-y-2">
                            {group.permissions.map((permission) => {
                              const checked = editPermissionIds.includes(
                                permission.id,
                              );
                              const disabled =
                                selectedRole.isSystem ||
                                !canAssignPermission(permission.key);

                              return (
                                <label
                                  key={permission.id}
                                  className={cn(
                                    "flex items-start gap-2.5 rounded-ui border px-2.5 py-2 text-xs transition-colors duration-150",
                                    checked
                                      ? "border-primary bg-surface text-foreground"
                                      : "border-transparent bg-surface/70 text-muted",
                                    disabled
                                      ? "cursor-default opacity-75"
                                      : "cursor-pointer hover:border-primary-line",
                                  )}
                                >
                                  <input
                                    type="checkbox"
                                    checked={checked}
                                    disabled={disabled}
                                    onChange={() =>
                                      toggleEditPermission(permission.id)
                                    }
                                    className="mt-0.5 h-4 w-4 accent-primary"
                                  />
                                  <span className="min-w-0">
                                    <span className="block font-semibold text-foreground">
                                      {permission.name}
                                    </span>
                                    <span className="block truncate font-mono text-[11px] text-muted">
                                      {permission.key}
                                    </span>
                                  </span>
                                </label>
                              );
                            })}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </Card>
              )}
            </div>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <Card padding="md" className="space-y-5 lg:col-span-5">
            <div className="flex items-start justify-between gap-2 border-b border-line pb-3">
              <div>
                <h2 className="font-display text-xl text-foreground">
                  Catálogo de Acciones
                </h2>
                <p className="text-xs text-muted">
                  Verbos reutilizables en los permisos ({actions.length}).
                </p>
              </div>
              <Badge variant={isSuperAdmin ? "primary" : "neutral"} size="sm">
                {isSuperAdmin ? "Editable" : "Solo lectura"}
              </Badge>
            </div>

            {isSuperAdmin ? (
              <form
                onSubmit={onCreateActionSubmit}
                noValidate
                className={surfacePanelStyles({
                  tone: "tinted",
                  className: "space-y-3 p-3.5",
                })}
              >
                <p className="text-xs font-bold text-primary-strong">
                  Registrar acción global
                </p>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <FormField
                    id="action-code"
                    label="Código"
                    placeholder="export"
                    error={createActionForm.formState.errors.code?.message}
                    {...createActionForm.register("code")}
                  />
                  <FormField
                    id="action-name"
                    label="Nombre"
                    placeholder="Exportar"
                    error={createActionForm.formState.errors.name?.message}
                    {...createActionForm.register("name")}
                  />
                </div>
                <Button
                  type="submit"
                  variant="primary"
                  size="sm"
                  disabled={createActionForm.formState.isSubmitting}
                >
                  <PlusIcon className="h-3.5 w-3.5" />
                  Agregar acción
                </Button>
              </form>
            ) : null}

            <div className="divide-y divide-line">
              {actions.map((action) => (
                <div
                  key={action.id}
                  className="flex items-center justify-between gap-2 py-2.5"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-foreground">
                      {action.name}
                    </p>
                    <p className="font-mono text-[11px] text-muted">
                      {action.code}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge
                      variant={statusBadgeVariant[action.status]}
                      size="sm"
                    >
                      {rbacStatusLabels[action.status]}
                    </Badge>
                    {isSuperAdmin ? (
                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label={`Eliminar acción ${action.code}`}
                        disabled={deletingCatalogId === action.id}
                        onClick={() => handleDeleteAction(action)}
                      >
                        <TrashIcon className="h-3.5 w-3.5 text-danger" />
                      </Button>
                    ) : null}
                  </div>
                </div>
              ))}
            </div>
          </Card>

          <Card padding="md" className="space-y-5 lg:col-span-7">
            <div className="flex items-start justify-between gap-2 border-b border-line pb-3">
              <div>
                <h2 className="font-display text-xl text-foreground">
                  Catálogo de Permisos
                </h2>
                <p className="text-xs text-muted">
                  Combinación recurso:acción disponible para asignar en roles.
                </p>
              </div>
              <Badge variant={isSuperAdmin ? "primary" : "neutral"} size="sm">
                {isSuperAdmin ? "Editable" : "Solo lectura"}
              </Badge>
            </div>

            {isSuperAdmin ? (
              <form
                onSubmit={onCreatePermissionSubmit}
                noValidate
                className={surfacePanelStyles({
                  tone: "tinted",
                  className: "space-y-3 p-3.5",
                })}
              >
                <p className="text-xs font-bold text-primary-strong">
                  Registrar permiso global
                </p>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <FormField
                    id="permission-resource"
                    label="Recurso"
                    placeholder="shipments"
                    error={
                      createPermissionForm.formState.errors.resource?.message
                    }
                    {...createPermissionForm.register("resource")}
                  />
                  <div>
                    <Label htmlFor="permission-action">Acción</Label>
                    <Select
                      id="permission-action"
                      className="mt-2"
                      {...createPermissionForm.register("actionId")}
                    >
                      <option value="">Selecciona acción…</option>
                      {actions.map((action) => (
                        <option key={action.id} value={action.id}>
                          {action.code} ({action.name})
                        </option>
                      ))}
                    </Select>
                  </div>
                  <FormField
                    id="permission-name"
                    label="Nombre"
                    placeholder="Ver envíos"
                    error={createPermissionForm.formState.errors.name?.message}
                    {...createPermissionForm.register("name")}
                  />
                </div>
                <Button
                  type="submit"
                  variant="primary"
                  size="sm"
                  disabled={createPermissionForm.formState.isSubmitting}
                >
                  <PlusIcon className="h-3.5 w-3.5" />
                  Agregar permiso
                </Button>
              </form>
            ) : null}

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {allPermissionGroups.map((group) => (
                <div
                  key={group.resource}
                  className="rounded-ui border border-line bg-surface p-3.5"
                >
                  <p className="font-mono text-xs font-bold text-primary-strong uppercase">
                    {group.resource}
                  </p>
                  <div className="mt-2.5 space-y-2">
                    {group.permissions.map((permission) => (
                      <div
                        key={permission.id}
                        className="flex items-center justify-between gap-2 rounded-ui border border-line/70 px-2.5 py-2"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-xs font-semibold text-foreground">
                            {permission.name}
                          </p>
                          <p className="truncate font-mono text-[11px] text-muted">
                            {permission.key}
                          </p>
                        </div>
                        {isSuperAdmin ? (
                          <Button
                            variant="ghost"
                            size="icon"
                            aria-label={`Eliminar permiso ${permission.key}`}
                            disabled={deletingCatalogId === permission.id}
                            onClick={() => handleDeletePermission(permission)}
                          >
                            <TrashIcon className="h-3.5 w-3.5 text-danger" />
                          </Button>
                        ) : null}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>
      )}
    </section>
  );
}
