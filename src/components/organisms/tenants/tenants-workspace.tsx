"use client";

import { useState } from "react";
import { Badge } from "@/components/atoms/badge";
import { Button } from "@/components/atoms/button";
import { Card } from "@/components/atoms/card";
import {
  BanIcon,
  BuildingIcon,
  CheckCircleIcon,
  PlusIcon,
  RefreshIcon,
  SearchIcon,
  TrashIcon,
  XIcon,
} from "@/components/atoms/icons";
import { Input } from "@/components/atoms/input";
import { Label } from "@/components/atoms/label";
import { Select } from "@/components/atoms/select";
import { ConfirmDialog } from "@/components/molecules/confirm-dialog";
import { KpiCard } from "@/components/molecules/kpi-card";
import { Pagination } from "@/components/molecules/pagination";
import { StateCard } from "@/components/molecules/state-card";
import { useTenantsWorkspace } from "@/hooks/tenants/use-tenants-workspace";
import type { Tenant } from "@/types/api";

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

export function TenantsWorkspace() {
  const {
    statusFilter,
    setStatusFilter,
    search,
    setSearch,
    items,
    filteredItems,
    loading,
    error,
    page,
    totalPages,
    stats,
    editorOpen,
    editingTenant,
    name,
    handleNameChange,
    slug,
    handleSlugChange,
    whatsappNumber,
    setWhatsappNumber,
    isActive,
    setIsActive,
    saving,
    togglingId,
    deletingId,
    copiedId,
    openCreate,
    openEdit,
    closeEditor,
    handleSave,
    handleToggleActive,
    handleDeleteTenant,
    handleCopyTenantId,
    refresh,
    goToPreviousPage,
    goToNextPage,
  } = useTenantsWorkspace();

  const [confirmDeleteTenant, setConfirmDeleteTenant] = useState<Tenant | null>(
    null,
  );

  return (
    <section className="min-w-0 space-y-5">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
        <div className="min-w-0">
          <h1 className="font-display text-2xl text-foreground sm:text-3xl lg:text-4xl">
            Empresas
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm leading-6 text-muted">
            Administra las empresas registradas en la plataforma, crea nuevas
            tiendas, actualiza su slug/WhatsApp y controla su estado operativo.
          </p>
        </div>

        <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">
          <Button
            variant="outline"
            size="sm"
            onClick={refresh}
            disabled={loading}
          >
            <RefreshIcon className="h-3.5 w-3.5" />
            Actualizar
          </Button>
          <Button
            variant={editorOpen && !editingTenant ? "secondary" : "primary"}
            size="sm"
            onClick={() => (editorOpen ? closeEditor() : openCreate())}
            aria-expanded={editorOpen}
          >
            {editorOpen ? (
              <>
                <XIcon className="h-3.5 w-3.5" />
                Cerrar formulario
              </>
            ) : (
              <>
                <PlusIcon className="h-3.5 w-3.5" />
                Nueva empresa
              </>
            )}
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-4">
        <KpiCard
          label="Total empresas"
          value={stats.total}
          tone="primary"
          icon={<BuildingIcon className="h-4 w-4 sm:h-5 sm:w-5" />}
        />
        <KpiCard
          label="Activas (pág.)"
          value={stats.activeCount}
          tone="success"
          icon={<CheckCircleIcon className="h-4 w-4 sm:h-5 sm:w-5" />}
        />
        <KpiCard
          label="Inactivas (pág.)"
          value={stats.inactiveCount}
          tone="accent"
          icon={<BanIcon className="h-4 w-4 sm:h-5 sm:w-5" />}
        />
      </div>

      {editorOpen ? (
        <Card tone="primary" padding="md">
          <div className="flex flex-wrap items-start justify-between gap-2 border-b border-line pb-3">
            <div>
              <p className="text-[11px] font-semibold tracking-wider text-primary-strong uppercase">
                {editingTenant ? "Edición de empresa" : "Alta de empresa"}
              </p>
              <h2 className="mt-0.5 font-display text-xl text-foreground">
                {editingTenant
                  ? `Editar ${editingTenant.name}`
                  : "Registrar nueva empresa"}
              </h2>
            </div>
            <Badge variant="primary" size="sm">
              {editingTenant ? editingTenant.slug : "Nueva tienda"}
            </Badge>
          </div>

          <form
            onSubmit={handleSave}
            noValidate
            className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3"
          >
            <div>
              <Label htmlFor="tenant-name">Nombre comercial</Label>
              <Input
                id="tenant-name"
                placeholder="Ej. Market Arte Ecuador"
                value={name}
                onChange={(event) => handleNameChange(event.target.value)}
                className="mt-1.5"
              />
            </div>

            <div>
              <Label htmlFor="tenant-slug">Slug único (URL / R2)</Label>
              <Input
                id="tenant-slug"
                placeholder="market-arte-ecuador"
                value={slug}
                onChange={(event) => handleSlugChange(event.target.value)}
                className="mt-1.5 font-mono"
              />
            </div>

            <div>
              <Label htmlFor="tenant-whatsapp">WhatsApp comercial</Label>
              <Input
                id="tenant-whatsapp"
                placeholder="+593991234567"
                value={whatsappNumber}
                onChange={(event) => setWhatsappNumber(event.target.value)}
                className="mt-1.5"
              />
            </div>

            <div className="flex items-center sm:col-span-2 lg:col-span-3">
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-ui border border-line bg-surface px-3 py-2 text-xs font-medium text-foreground">
                <input
                  type="checkbox"
                  checked={isActive}
                  onChange={(event) => setIsActive(event.target.checked)}
                  className="h-4 w-4 cursor-pointer accent-primary"
                />
                Empresa activa y habilitada para operar
              </label>
            </div>

            <div className="flex justify-end gap-2 sm:col-span-2 lg:col-span-3">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={closeEditor}
              >
                Cancelar
              </Button>
              <Button
                type="submit"
                variant="primary"
                size="sm"
                disabled={saving}
              >
                {saving
                  ? "Guardando…"
                  : editingTenant
                    ? "Guardar cambios"
                    : "Crear empresa"}
              </Button>
            </div>
          </form>
        </Card>
      ) : null}

      <Card padding="none" className="p-3.5 sm:p-4">
        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative min-w-0 flex-1 sm:max-w-md">
            <SearchIcon className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted" />
            <Input
              type="search"
              tone="default"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Buscar por nombre, slug, WhatsApp o ID…"
              aria-label="Buscar empresas"
              className="pl-9"
            />
          </div>

          <Select
            tone="default"
            controlSize="sm"
            aria-label="Filtrar empresas por estado"
            value={statusFilter}
            onChange={(event) =>
              setStatusFilter(
                event.target.value as "ALL" | "ACTIVE" | "INACTIVE",
              )
            }
            className="w-full sm:w-48"
          >
            <option value="ALL">Todos los estados</option>
            <option value="ACTIVE">Solo activas</option>
            <option value="INACTIVE">Solo inactivas</option>
          </Select>
        </div>
      </Card>

      {loading ? (
        <StateCard message="Cargando empresas…" role="status" />
      ) : error ? (
        <StateCard tone="danger" message={error} role="alert" />
      ) : items.length === 0 ? (
        <StateCard message="No hay empresas registradas para este filtro." />
      ) : (
        <Card padding="none" className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-line bg-primary-soft/20 text-[11px] font-semibold tracking-wider text-muted uppercase">
                  <th className="px-3.5 py-2.5">Empresa</th>
                  <th className="px-3.5 py-2.5">Tenant ID</th>
                  <th className="px-3.5 py-2.5">WhatsApp</th>
                  <th className="px-3.5 py-2.5">Estado</th>
                  <th className="px-3.5 py-2.5">Alta</th>
                  <th className="px-3.5 py-2.5 text-right">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {filteredItems.map((tenant) => (
                  <tr
                    key={tenant.id}
                    className="bg-surface transition-colors hover:bg-primary-soft/20"
                  >
                    <td className="px-3.5 py-3">
                      <p className="text-sm font-semibold text-foreground">
                        {tenant.name}
                      </p>
                      <p className="font-mono text-[11px] text-muted">
                        /{tenant.slug}
                      </p>
                    </td>
                    <td className="px-3.5 py-3">
                      <div className="flex items-center gap-1.5">
                        <code className="max-w-[140px] truncate rounded-sm border border-line bg-background/60 px-1.5 py-0.5 font-mono text-[11px] text-foreground">
                          {tenant.id}
                        </code>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => handleCopyTenantId(tenant.id)}
                        >
                          {copiedId === tenant.id ? "Copiado" : "Copiar"}
                        </Button>
                      </div>
                    </td>
                    <td className="px-3.5 py-3 font-mono text-xs text-foreground">
                      {tenant.whatsappNumber}
                    </td>
                    <td className="px-3.5 py-3">
                      <Badge
                        variant={tenant.isActive ? "success" : "neutral"}
                        size="sm"
                      >
                        {tenant.isActive ? "Activa" : "Inactiva"}
                      </Badge>
                    </td>
                    <td className="px-3.5 py-3 whitespace-nowrap text-muted">
                      {formatDate(tenant.createdAt)}
                    </td>
                    <td className="px-3.5 py-3 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => openEdit(tenant)}
                        >
                          Editar
                        </Button>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          disabled={togglingId === tenant.id}
                          onClick={() => handleToggleActive(tenant)}
                        >
                          {togglingId === tenant.id
                            ? "…"
                            : tenant.isActive
                              ? "Pausar"
                              : "Activar"}
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          aria-label={`Eliminar empresa ${tenant.name}`}
                          disabled={deletingId === tenant.id}
                          onClick={() => setConfirmDeleteTenant(tenant)}
                          className="text-danger hover:bg-danger/10 hover:text-danger"
                        >
                          <TrashIcon className="h-4 w-4" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="border-t border-line px-3.5 py-3">
            <Pagination
              page={page}
              totalPages={totalPages}
              onPrevious={goToPreviousPage}
              onNext={goToNextPage}
            />
          </div>
        </Card>
      )}

      <ConfirmDialog
        open={Boolean(confirmDeleteTenant)}
        title="¿Eliminar esta empresa?"
        description={
          confirmDeleteTenant
            ? `Se eliminará la empresa "${confirmDeleteTenant.name}" (slug: ${confirmDeleteTenant.slug}). Asegúrate de que no tenga operaciones activas; esta acción es irreversible.`
            : ""
        }
        confirmLabel="Sí, eliminar empresa"
        tone="danger"
        busy={
          Boolean(confirmDeleteTenant) &&
          deletingId === confirmDeleteTenant?.id
        }
        onCancel={() => setConfirmDeleteTenant(null)}
        onConfirm={async () => {
          if (!confirmDeleteTenant) {
            return;
          }
          const target = confirmDeleteTenant;
          setConfirmDeleteTenant(null);
          await handleDeleteTenant(target);
        }}
      />
    </section>
  );
}
