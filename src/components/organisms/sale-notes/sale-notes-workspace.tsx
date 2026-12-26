"use client";

import { Badge } from "@/components/atoms/badge";
import { Button } from "@/components/atoms/button";
import { Card } from "@/components/atoms/card";
import {
  CheckCircleIcon,
  FileTextIcon,
  RefreshIcon,
  SearchIcon,
  ShieldIcon,
} from "@/components/atoms/icons";
import { Input } from "@/components/atoms/input";
import { Label } from "@/components/atoms/label";
import { Select } from "@/components/atoms/select";
import { KpiCard } from "@/components/molecules/kpi-card";
import { Pagination } from "@/components/molecules/pagination";
import { StateCard } from "@/components/molecules/state-card";
import {
  buildSaleNoteShareWhatsAppUrl,
  useSaleNotesWorkspace,
} from "@/hooks/sale-notes/use-sale-notes-workspace";
import { downloadCsv } from "@/lib/export/csv";

function formatDateTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) {
    return iso;
  }
  return new Intl.DateTimeFormat("es-EC", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

export function SaleNotesWorkspace() {
  const {
    isSuperAdmin,
    canResendEmail,
    tenants,
    selectedTenantId,
    setSelectedTenantId,
    fromDate,
    setFromDate,
    toDate,
    setToDate,
    search,
    setSearch,
    items,
    filteredItems,
    loading,
    error,
    page,
    totalPages,
    stats,
    copiedNoteId,
    resendingNoteId,
    handleCopyLink,
    handleResendEmail,
    refresh,
    goToPreviousPage,
    goToNextPage,
  } = useSaleNotesWorkspace();

  return (
    <section className="min-w-0 space-y-5">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
        <div className="min-w-0">
          <h1 className="font-display text-2xl text-foreground sm:text-3xl lg:text-4xl">
            Notas de Venta
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm leading-6 text-muted">
            Historial centralizado de comprobantes PDF emitidos para órdenes
            completadas, con filtros por fecha, envío por WhatsApp y reenvío por
            correo.
          </p>
        </div>

        <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">
          {isSuperAdmin ? (
            <Select
              tone="default"
              controlSize="sm"
              aria-label="Filtrar notas de venta por empresa"
              value={selectedTenantId}
              onChange={(event) => setSelectedTenantId(event.target.value)}
              className="w-full sm:w-52"
            >
              <option value="">Todas las empresas</option>
              {tenants.map((tenant) => (
                <option key={tenant.id} value={tenant.id}>
                  {tenant.name} ({tenant.slug})
                </option>
              ))}
            </Select>
          ) : null}

          <Button
            variant="outline"
            size="sm"
            onClick={() =>
              downloadCsv(
                `notas-de-venta-${new Date().toISOString().slice(0, 10)}.csv`,
                [
                  "Número",
                  "Orden",
                  "Emitida",
                  "Cliente",
                  "Cédula/RUC",
                  "Email",
                  "Teléfono",
                  "PDF",
                ],
                filteredItems.map((note) => [
                  note.number,
                  note.orderId,
                  note.issuedAt,
                  note.customer.name ?? "",
                  note.customer.taxId ?? "",
                  note.customer.email ?? "",
                  note.customer.phone ?? "",
                  note.pdfUrl,
                ]),
              )
            }
            disabled={loading || filteredItems.length === 0}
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

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-4">
        <KpiCard
          label="Total notas emitidas"
          value={stats.total}
          tone="primary"
          icon={<FileTextIcon className="h-4 w-4 sm:h-5 sm:w-5" />}
        />
        <KpiCard
          label="Con correo (pág.)"
          value={stats.withEmail}
          tone="success"
          icon={<CheckCircleIcon className="h-4 w-4 sm:h-5 sm:w-5" />}
        />
        <KpiCard
          label="Con WhatsApp (pág.)"
          value={stats.withPhone}
          tone="accent"
          icon={<ShieldIcon className="h-4 w-4 sm:h-5 sm:w-5" />}
        />
      </div>

      <Card padding="none" className="p-3.5 sm:p-4">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-12 md:items-end">
          <div className="md:col-span-6">
            <Label htmlFor="sale-notes-search">Buscar comprobante</Label>
            <div className="relative mt-1.5">
              <SearchIcon className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted" />
              <Input
                id="sale-notes-search"
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Número NV, orden, cliente, cédula/RUC o email…"
                className="pl-9"
              />
            </div>
          </div>

          <div className="md:col-span-3">
            <Label htmlFor="sale-notes-from">Desde</Label>
            <Input
              id="sale-notes-from"
              type="date"
              value={fromDate}
              onChange={(event) => setFromDate(event.target.value)}
              className="mt-1.5"
            />
          </div>

          <div className="md:col-span-3">
            <Label htmlFor="sale-notes-to">Hasta</Label>
            <Input
              id="sale-notes-to"
              type="date"
              value={toDate}
              onChange={(event) => setToDate(event.target.value)}
              className="mt-1.5"
            />
          </div>
        </div>
      </Card>

      {loading ? (
        <StateCard message="Cargando notas de venta…" role="status" />
      ) : error ? (
        <StateCard tone="danger" message={error} role="alert" />
      ) : items.length === 0 ? (
        <StateCard message="No hay notas de venta emitidas para este filtro." />
      ) : (
        <Card padding="none" className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-line bg-primary-soft/20 text-[11px] font-semibold tracking-wider text-muted uppercase">
                  <th className="px-3.5 py-2.5">Comprobante</th>
                  <th className="px-3.5 py-2.5">Cliente</th>
                  <th className="px-3.5 py-2.5">Emitida</th>
                  <th className="px-3.5 py-2.5 text-right">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {filteredItems.map((note) => (
                  <tr
                    key={note.id}
                    className="bg-surface transition-colors hover:bg-primary-soft/20"
                  >
                    <td className="px-3.5 py-3">
                      <div className="flex items-center gap-1.5">
                        <span className="font-mono text-sm font-bold text-foreground">
                          {note.number}
                        </span>
                        <Badge variant="success" size="sm">
                          PDF
                        </Badge>
                      </div>
                      <p className="mt-0.5 font-mono text-[11px] text-muted">
                        Orden: {note.orderId}
                      </p>
                    </td>

                    <td className="px-3.5 py-3">
                      <p className="font-semibold text-foreground">
                        {note.customer.name ?? "Consumidor final"}
                        {note.customer.taxId ? (
                          <span className="ml-1.5 font-mono text-[11px] font-normal text-muted">
                            ({note.customer.taxId})
                          </span>
                        ) : null}
                      </p>
                      <p className="mt-0.5 text-[11px] text-muted">
                        {note.customer.email ?? "Sin email"} ·{" "}
                        {note.customer.phone ?? "Sin teléfono"}
                      </p>
                    </td>

                    <td className="px-3.5 py-3 whitespace-nowrap text-muted tabular-nums">
                      {formatDateTime(note.issuedAt)}
                    </td>

                    <td className="px-3.5 py-3 text-right">
                      <div className="flex flex-wrap items-center justify-end gap-1.5">
                        <a
                          href={note.pdfUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex min-h-8 items-center justify-center rounded-ui border border-primary-line bg-primary-soft/60 px-2.5 py-1 text-xs font-semibold text-primary-strong transition-colors hover:bg-primary-soft"
                        >
                          Abrir PDF
                        </a>
                        <a
                          href={buildSaleNoteShareWhatsAppUrl(note)}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex min-h-8 items-center justify-center rounded-ui border border-success/40 bg-success/10 px-2.5 py-1 text-xs font-semibold text-success transition-colors hover:bg-success/15"
                        >
                          WhatsApp
                        </a>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => handleCopyLink(note)}
                        >
                          {copiedNoteId === note.id ? "Copiado" : "Copiar link"}
                        </Button>
                        {canResendEmail ? (
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            disabled={resendingNoteId === note.id}
                            onClick={() => handleResendEmail(note)}
                          >
                            {resendingNoteId === note.id
                              ? "Enviando…"
                              : "Reenviar correo"}
                          </Button>
                        ) : null}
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
    </section>
  );
}
