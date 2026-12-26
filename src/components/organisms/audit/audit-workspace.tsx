"use client";

import { Badge } from "@/components/atoms/badge";
import { Button } from "@/components/atoms/button";
import { Card } from "@/components/atoms/card";
import {
  AlertTriangleIcon,
  CheckCircleIcon,
  FileTextIcon,
  RefreshIcon,
  SearchIcon,
  ShieldIcon,
} from "@/components/atoms/icons";
import { Input } from "@/components/atoms/input";
import { Select } from "@/components/atoms/select";
import { KpiCard } from "@/components/molecules/kpi-card";
import { Pagination } from "@/components/molecules/pagination";
import { StateCard } from "@/components/molecules/state-card";
import {
  auditActionLabels,
  auditChannelLabels,
  useAuditWorkspace,
} from "@/hooks/audit/use-audit-workspace";
import { downloadCsv } from "@/lib/export/csv";
import type { AuditAction, AuditChannel } from "@/types/api";

function formatDateTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) {
    return iso;
  }
  return new Intl.DateTimeFormat("es-EC", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  }).format(date);
}

export function AuditWorkspace() {
  const {
    isSuperAdmin,
    tenants,
    selectedTenantId,
    setSelectedTenantId,
    actionFilter,
    setActionFilter,
    channelFilter,
    setChannelFilter,
    successFilter,
    setSuccessFilter,
    search,
    setSearch,
    days,
    setDays,
    items,
    total,
    loading,
    error,
    summary,
    page,
    totalPages,
    refresh,
    goToPreviousPage,
    goToNextPage,
  } = useAuditWorkspace();

  return (
    <section className="min-w-0 space-y-5">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
        <div className="min-w-0">
          <h1 className="font-display text-2xl text-foreground sm:text-3xl lg:text-4xl">
            Auditoría y Accesos
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm leading-6 text-muted">
            Supervisa inicios de sesión, intentos fallidos, acciones críticas,
            canal de origen, IP, dispositivo y ubicación en tiempo real.
          </p>
        </div>

        <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">
          {isSuperAdmin ? (
            <Select
              tone="default"
              controlSize="sm"
              aria-label="Filtrar auditoría por empresa"
              value={selectedTenantId}
              onChange={(event) => setSelectedTenantId(event.target.value)}
              className="w-full sm:w-48"
            >
              <option value="">Todas las empresas</option>
              {tenants.map((tenant) => (
                <option key={tenant.id} value={tenant.id}>
                  {tenant.name} ({tenant.slug})
                </option>
              ))}
            </Select>
          ) : null}

          <Select
            tone="default"
            controlSize="sm"
            aria-label="Periodo del resumen de auditoría"
            value={String(days)}
            onChange={(event) => setDays(Number(event.target.value))}
            className="w-36"
          >
            <option value="7">Últimos 7 días</option>
            <option value="30">Últimos 30 días</option>
            <option value="90">Últimos 90 días</option>
          </Select>

          <Button
            variant="outline"
            size="sm"
            onClick={() =>
              downloadCsv(
                `auditoria-${new Date().toISOString().slice(0, 10)}.csv`,
                [
                  "Fecha",
                  "Email",
                  "Rol",
                  "Acción",
                  "Canal",
                  "Éxito",
                  "Motivo",
                  "Método",
                  "Ruta",
                  "HTTP",
                  "IP",
                  "Ciudad",
                  "País",
                  "Navegador",
                  "SO",
                  "Dispositivo",
                ],
                items.map((log) => [
                  log.createdAt,
                  log.email ?? "",
                  log.userRole ?? "",
                  auditActionLabels[log.action] ?? log.action,
                  auditChannelLabels[log.channel] ?? log.channel,
                  log.success ? "Sí" : "No",
                  log.failureReason ?? "",
                  log.httpMethod ?? "",
                  log.path ?? "",
                  log.statusCode ?? "",
                  log.ipAddress ?? "",
                  log.city ?? "",
                  log.country ?? "",
                  log.browser ?? "",
                  log.os ?? "",
                  log.deviceType ?? "",
                ]),
              )
            }
            disabled={loading || items.length === 0}
          >
            <FileTextIcon className="h-3.5 w-3.5" />
            Exportar CSV
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={refresh}
            disabled={loading}
          >
            <RefreshIcon className="h-3.5 w-3.5" />
            Actualizar
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <KpiCard
          label={`Eventos (${days}d)`}
          value={summary?.totalEvents ?? total}
          tone="primary"
          icon={<ShieldIcon className="h-4 w-4 sm:h-5 sm:w-5" />}
        />
        <KpiCard
          label={`Logins exitosos (${days}d)`}
          value={summary?.loginSuccessCount ?? 0}
          tone="success"
          icon={<CheckCircleIcon className="h-4 w-4 sm:h-5 sm:w-5" />}
        />
        <KpiCard
          label={`Logins fallidos (${days}d)`}
          value={summary?.loginFailedCount ?? 0}
          tone={(summary?.loginFailedCount ?? 0) > 0 ? "danger" : "primary"}
          icon={<AlertTriangleIcon className="h-4 w-4 sm:h-5 sm:w-5" />}
        />
        <KpiCard
          label="Canales activos"
          value={summary?.byChannel.length ?? 0}
          tone="accent"
          icon={<ShieldIcon className="h-4 w-4 sm:h-5 sm:w-5" />}
        />
      </div>

      {summary &&
      (summary.byChannel.length > 0 || summary.topLocations.length > 0) ? (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <Card padding="md" className="space-y-2.5">
            <h2 className="text-xs font-bold tracking-wider text-muted uppercase">
              Distribución por canal ({days}d)
            </h2>
            <div className="flex flex-wrap gap-2">
              {summary.byChannel.map((entry) => (
                <Badge key={entry.channel} variant="neutral" size="sm">
                  {auditChannelLabels[entry.channel as AuditChannel] ??
                    entry.channel}
                  : <strong className="ml-1 tabular-nums">{entry.count}</strong>
                </Badge>
              ))}
            </div>
          </Card>

          <Card padding="md" className="space-y-2.5">
            <h2 className="text-xs font-bold tracking-wider text-muted uppercase">
              Ubicaciones principales ({days}d)
            </h2>
            {summary.topLocations.length === 0 ? (
              <p className="text-xs text-muted">
                Sin geolocalización registrada en este periodo.
              </p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {summary.topLocations.slice(0, 6).map((loc, index) => (
                  <Badge
                    key={`${loc.country ?? "na"}-${loc.city ?? index}`}
                    variant="primary"
                    size="sm"
                  >
                    {[loc.city, loc.country].filter(Boolean).join(", ") ||
                      "Local / Privada"}{" "}
                    ({loc.count})
                  </Badge>
                ))}
              </div>
            )}
          </Card>
        </div>
      ) : null}

      <Card padding="none" className="p-3.5 sm:p-4">
        <div className="grid grid-cols-1 gap-2.5 md:grid-cols-12">
          <div className="relative md:col-span-5">
            <SearchIcon className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted" />
            <Input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Buscar por email, IP, ruta o recurso…"
              aria-label="Buscar eventos de auditoría"
              className="pl-9"
            />
          </div>

          <div className="md:col-span-3">
            <Select
              tone="default"
              controlSize="sm"
              aria-label="Filtrar por acción"
              value={actionFilter}
              onChange={(event) =>
                setActionFilter(event.target.value as "ALL" | AuditAction)
              }
            >
              <option value="ALL">Todas las acciones</option>
              {Object.entries(auditActionLabels).map(([key, label]) => (
                <option key={key} value={key}>
                  {label}
                </option>
              ))}
            </Select>
          </div>

          <div className="md:col-span-2">
            <Select
              tone="default"
              controlSize="sm"
              aria-label="Filtrar por canal"
              value={channelFilter}
              onChange={(event) =>
                setChannelFilter(event.target.value as "ALL" | AuditChannel)
              }
            >
              <option value="ALL">Todos los canales</option>
              {Object.entries(auditChannelLabels).map(([key, label]) => (
                <option key={key} value={key}>
                  {label}
                </option>
              ))}
            </Select>
          </div>

          <div className="md:col-span-2">
            <Select
              tone="default"
              controlSize="sm"
              aria-label="Filtrar por resultado"
              value={successFilter}
              onChange={(event) =>
                setSuccessFilter(
                  event.target.value as "ALL" | "true" | "false",
                )
              }
            >
              <option value="ALL">Éxito y fallos</option>
              <option value="true">Solo exitosos</option>
              <option value="false">Solo fallidos</option>
            </Select>
          </div>
        </div>
      </Card>

      {loading ? (
        <StateCard message="Cargando registros de auditoría…" role="status" />
      ) : error ? (
        <StateCard tone="danger" message={error} role="alert" />
      ) : items.length === 0 ? (
        <StateCard message="No hay eventos de auditoría para este filtro." />
      ) : (
        <Card padding="none" className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-line bg-primary-soft/20 text-[11px] font-semibold tracking-wider text-muted uppercase">
                  <th className="px-3.5 py-2.5">Fecha</th>
                  <th className="px-3.5 py-2.5">Usuario / Rol</th>
                  <th className="px-3.5 py-2.5">Acción / Canal</th>
                  <th className="px-3.5 py-2.5">Ruta / Resultado</th>
                  <th className="px-3.5 py-2.5">Origen / Dispositivo</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {items.map((log) => (
                  <tr
                    key={log.id}
                    className="bg-surface transition-colors hover:bg-primary-soft/20"
                  >
                    <td className="px-3.5 py-3 whitespace-nowrap text-muted tabular-nums">
                      {formatDateTime(log.createdAt)}
                    </td>
                    <td className="px-3.5 py-3">
                      <p className="font-semibold text-foreground">
                        {log.email ?? "Anónimo / Sistema"}
                      </p>
                      <p className="text-[11px] text-muted">
                        {log.userRole ?? "—"}
                      </p>
                    </td>
                    <td className="px-3.5 py-3">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <Badge
                          variant={log.success ? "success" : "danger"}
                          size="sm"
                        >
                          {auditActionLabels[log.action] ?? log.action}
                        </Badge>
                        <Badge variant="neutral" size="sm">
                          {auditChannelLabels[log.channel] ?? log.channel}
                        </Badge>
                      </div>
                      {log.failureReason ? (
                        <p className="mt-1 text-[11px] text-danger">
                          {log.failureReason}
                        </p>
                      ) : null}
                    </td>
                    <td className="px-3.5 py-3">
                      <p className="max-w-[240px] truncate font-mono text-[11px] text-foreground">
                        {log.httpMethod ? `${log.httpMethod} ` : ""}
                        {log.path ?? log.resource ?? "—"}
                      </p>
                      {log.statusCode ? (
                        <p className="mt-0.5 font-mono text-[11px] text-muted">
                          HTTP {log.statusCode}
                        </p>
                      ) : null}
                    </td>
                    <td className="px-3.5 py-3">
                      <p className="font-mono text-[11px] text-foreground">
                        {log.ipAddress ?? "—"}
                        {log.city || log.country
                          ? ` · ${[log.city, log.country].filter(Boolean).join(", ")}`
                          : ""}
                      </p>
                      <p className="mt-0.5 text-[11px] text-muted">
                        {[log.browser, log.os, log.deviceType]
                          .filter(Boolean)
                          .join(" · ") || "—"}
                      </p>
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
    </section>
  );
}
