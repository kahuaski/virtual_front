"use client";

import { Badge } from "@/components/atoms/badge";
import { Button } from "@/components/atoms/button";
import { Card } from "@/components/atoms/card";
import {
  AlertTriangleIcon,
  BanIcon,
  BuildingIcon,
  CheckCircleIcon,
  FileTextIcon,
  PlusIcon,
  RefreshIcon,
  ShieldIcon,
  XIcon,
} from "@/components/atoms/icons";
import { Input } from "@/components/atoms/input";
import { Label } from "@/components/atoms/label";
import { Select } from "@/components/atoms/select";
import { Textarea } from "@/components/atoms/textarea";
import { KpiCard } from "@/components/molecules/kpi-card";
import { Pagination } from "@/components/molecules/pagination";
import { StateCard } from "@/components/molecules/state-card";
import {
  evidenceStatusLabels,
  formatEvidenceAmount,
  usePaymentsWorkspace,
} from "@/hooks/payments/use-payments-workspace";
import { cn } from "@/lib/ui/cn";
import { surfacePanelStyles, type BadgeVariant } from "@/lib/ui/variants";
import type { PaymentEvidenceStatus } from "@/types/api";

const evidenceStatusVariant: Record<PaymentEvidenceStatus, BadgeVariant> = {
  UNMATCHED: "accent",
  MATCHED: "primary",
  APPROVED: "success",
  REJECTED: "danger",
};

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
  }).format(date);
}

export function PaymentsWorkspace() {
  const {
    isSuperAdmin,
    canWriteSales,
    canReadSettings,
    canEditSettings,
    activeTab,
    setActiveTab,
    tenants,
    selectedTenantId,
    setSelectedTenantId,
    effectiveTenantId,
    statusFilter,
    setStatusFilter,
    items,
    loading,
    error,
    page,
    totalPages,
    stats,
    selectedEvidence,
    selectEvidence,
    clearSelection,
    approveIntentId,
    setApproveIntentId,
    approveAmount,
    setApproveAmount,
    approveReference,
    setApproveReference,
    rejectReason,
    setRejectReason,
    submittingReview,
    handleApproveEvidence,
    handleRejectEvidence,
    recordOpen,
    toggleRecordOpen,
    recFrom,
    setRecFrom,
    recSubject,
    setRecSubject,
    recAmount,
    setRecAmount,
    recCurrency,
    setRecCurrency,
    recReference,
    setRecReference,
    recPaymentIntentId,
    setRecPaymentIntentId,
    recordingEvidence,
    handleRecordEvidence,
    settingsLoading,
    savingSettings,
    whatsappNumber,
    setWhatsappNumber,
    bankForm,
    updateBankField,
    handleSavePaymentSettings,
    refresh,
    goToPreviousPage,
    goToNextPage,
  } = usePaymentsWorkspace();

  return (
    <section className="min-w-0 space-y-5 sm:space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div className="min-w-0">
          <h1 className="font-display text-2xl text-foreground sm:text-3xl lg:text-4xl">
            Pagos, Transferencias y Cobros
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm leading-6 text-muted">
            Revisa comprobantes de transferencia reportados por clientes o
            bancos, aprueba o rechaza con trazabilidad y configura tus cuentas y
            WhatsApp de cobro.
          </p>
        </div>

        <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">
          {isSuperAdmin ? (
            <Select
              tone="default"
              controlSize="sm"
              aria-label="Seleccionar empresa para pagos"
              value={selectedTenantId}
              onChange={(event) => setSelectedTenantId(event.target.value)}
              className="w-full sm:w-52"
            >
              <option value="">Selecciona empresa…</option>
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
            onClick={refresh}
            disabled={loading}
          >
            <RefreshIcon className="h-3.5 w-3.5" />
            Actualizar
          </Button>

          {activeTab === "evidences" && canWriteSales ? (
            <Button
              variant={recordOpen ? "secondary" : "primary"}
              size="sm"
              onClick={toggleRecordOpen}
              aria-expanded={recordOpen}
            >
              {recordOpen ? (
                <>
                  <XIcon className="h-3.5 w-3.5" />
                  Cerrar registro
                </>
              ) : (
                <>
                  <PlusIcon className="h-3.5 w-3.5" />
                  Registrar evidencia
                </>
              )}
            </Button>
          ) : null}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <KpiCard
          label="Evidencias totales"
          value={stats.total}
          tone="primary"
          icon={<FileTextIcon className="h-4 w-4 sm:h-5 sm:w-5" />}
        />
        <KpiCard
          label="Pendientes revisión"
          value={stats.pendingCount}
          tone={stats.pendingCount > 0 ? "accent" : "primary"}
          icon={<AlertTriangleIcon className="h-4 w-4 sm:h-5 sm:w-5" />}
        />
        <KpiCard
          label="Aprobadas (pág.)"
          value={stats.approvedCount}
          tone="success"
          icon={<CheckCircleIcon className="h-4 w-4 sm:h-5 sm:w-5" />}
        />
        <KpiCard
          label="Rechazadas (pág.)"
          value={stats.rejectedCount}
          tone={stats.rejectedCount > 0 ? "danger" : "primary"}
          icon={<BanIcon className="h-4 w-4 sm:h-5 sm:w-5" />}
        />
      </div>

      <div
        role="tablist"
        aria-label="Secciones de pagos y cobros"
        className="flex flex-wrap gap-2 border-b border-line pb-3"
      >
        <Button
          role="tab"
          aria-selected={activeTab === "evidences"}
          variant={activeTab === "evidences" ? "primary" : "outline"}
          size="sm"
          onClick={() => setActiveTab("evidences")}
        >
          <FileTextIcon className="h-3.5 w-3.5" />
          Evidencias de transferencia
        </Button>

        {canReadSettings ? (
          <Button
            role="tab"
            aria-selected={activeTab === "settings"}
            variant={activeTab === "settings" ? "primary" : "outline"}
            size="sm"
            onClick={() => setActiveTab("settings")}
          >
            <BuildingIcon className="h-3.5 w-3.5" />
            Cuentas bancarias y WhatsApp
          </Button>
        ) : null}
      </div>

      {!effectiveTenantId ? (
        <StateCard
          tone="accent"
          title="Selecciona una empresa"
          message="Elige una empresa activa para gestionar evidencias bancarias y configuración de cobro."
        />
      ) : activeTab === "evidences" ? (
        <div className="space-y-5">
          {recordOpen && canWriteSales ? (
            <Card tone="primary" padding="md">
              <div className="flex flex-wrap items-start justify-between gap-2 border-b border-line pb-3">
                <div>
                  <h2 className="font-display text-xl text-foreground">
                    Registrar evidencia bancaria manual
                  </h2>
                  <p className="text-xs text-muted">
                    Registra una transferencia recibida para su validación
                    humana antes de aprobar la orden.
                  </p>
                </div>
                <Badge variant="primary" size="sm">
                  Registro manual
                </Badge>
              </div>

              <form
                onSubmit={handleRecordEvidence}
                className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3"
              >
                <div>
                  <Label htmlFor="rec-from">Remitente / Banco</Label>
                  <Input
                    id="rec-from"
                    placeholder="notificaciones@bancopichincha.com"
                    value={recFrom}
                    onChange={(event) => setRecFrom(event.target.value)}
                    className="mt-1.5"
                  />
                </div>
                <div>
                  <Label htmlFor="rec-reference">Referencia bancaria</Label>
                  <Input
                    id="rec-reference"
                    placeholder="TRF-998811"
                    value={recReference}
                    onChange={(event) => setRecReference(event.target.value)}
                    className="mt-1.5"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <Label htmlFor="rec-amount">Monto</Label>
                    <Input
                      id="rec-amount"
                      placeholder="49.90"
                      value={recAmount}
                      onChange={(event) => setRecAmount(event.target.value)}
                      className="mt-1.5"
                    />
                  </div>
                  <div>
                    <Label htmlFor="rec-currency">Divisa</Label>
                    <Input
                      id="rec-currency"
                      maxLength={3}
                      value={recCurrency}
                      onChange={(event) =>
                        setRecCurrency(event.target.value.toUpperCase())
                      }
                      className="mt-1.5"
                    />
                  </div>
                </div>
                <div>
                  <Label htmlFor="rec-subject">Asunto / Concepto</Label>
                  <Input
                    id="rec-subject"
                    value={recSubject}
                    onChange={(event) => setRecSubject(event.target.value)}
                    className="mt-1.5"
                  />
                </div>
                <div className="sm:col-span-2">
                  <Label htmlFor="rec-intent">
                    ID intento de pago (opcional)
                  </Label>
                  <Input
                    id="rec-intent"
                    placeholder="paymentIntentId si ya lo conoces"
                    value={recPaymentIntentId}
                    onChange={(event) =>
                      setRecPaymentIntentId(event.target.value)
                    }
                    className="mt-1.5"
                  />
                </div>
                <div className="flex justify-end gap-2 sm:col-span-2 lg:col-span-3">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={toggleRecordOpen}
                  >
                    Cancelar
                  </Button>
                  <Button
                    type="submit"
                    variant="primary"
                    size="sm"
                    disabled={recordingEvidence}
                  >
                    {recordingEvidence ? "Registrando…" : "Guardar evidencia"}
                  </Button>
                </div>
              </form>
            </Card>
          ) : null}

          <Card padding="sm">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs font-semibold text-muted">
                Filtrar por estado de revisión
              </p>
              <Select
                tone="default"
                controlSize="sm"
                aria-label="Filtrar evidencias por estado"
                value={statusFilter}
                onChange={(event) =>
                  setStatusFilter(
                    event.target.value as PaymentEvidenceStatus | "ALL",
                  )
                }
                className="w-full sm:w-52"
              >
                <option value="ALL">Todos los estados</option>
                <option value="UNMATCHED">Sin emparejar</option>
                <option value="MATCHED">Emparejadas</option>
                <option value="APPROVED">Aprobadas</option>
                <option value="REJECTED">Rechazadas</option>
              </Select>
            </div>
          </Card>

          {error ? (
            <StateCard
              tone="danger"
              title="No se pudieron cargar las evidencias"
              message={error}
              role="alert"
            />
          ) : loading ? (
            <StateCard
              tone="primary"
              title="Cargando evidencias"
              message="Obteniendo comprobantes de transferencia…"
            />
          ) : items.length === 0 ? (
            <StateCard
              tone="default"
              title="Sin evidencias de transferencia"
              message="Cuando un cliente envíe un comprobante o registres uno manual aparecerá aquí."
            />
          ) : (
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
              <div className="space-y-2.5 lg:col-span-6">
                {items.map((evidence) => {
                  const isSelected = selectedEvidence?.id === evidence.id;
                  return (
                    <button
                      key={evidence.id}
                      type="button"
                      onClick={() => selectEvidence(evidence)}
                      aria-pressed={isSelected}
                      className={cn(
                        "w-full rounded-ui border p-4 text-left transition-[border-color,background-color] duration-150",
                        isSelected
                          ? "border-primary bg-primary-soft/40 shadow-low"
                          : "border-line bg-surface shadow-low hover:border-primary-line hover:bg-primary-soft/20",
                      )}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="truncate font-mono text-sm font-bold text-foreground">
                            Ref. {evidence.reference}
                          </p>
                          <p className="mt-0.5 truncate text-xs text-muted">
                            {evidence.from} · {evidence.provider}
                          </p>
                        </div>
                        <Badge
                          variant={evidenceStatusVariant[evidence.status]}
                          size="sm"
                        >
                          {evidenceStatusLabels[evidence.status]}
                        </Badge>
                      </div>

                      <p className="mt-2 line-clamp-2 text-xs text-foreground/85">
                        {evidence.subject}
                      </p>

                      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-line/70 pt-2 text-xs tabular-nums">
                        <span className="font-bold text-primary-strong">
                          {evidence.currency} {formatEvidenceAmount(evidence)}
                        </span>
                        <span className="text-muted">
                          {formatDateTime(evidence.receivedAt)}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="lg:col-span-6">
                {!selectedEvidence ? (
                  <StateCard
                    tone="default"
                    title="Selecciona una evidencia"
                    message="Elige un comprobante del listado para verificar monto, referencia y aprobar o rechazar."
                  />
                ) : (
                  <Card padding="md" className="space-y-4">
                    <div className="flex items-start justify-between gap-2 border-b border-line pb-3">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <h2 className="font-display text-xl text-foreground">
                            Revisión de transferencia
                          </h2>
                          <Badge
                            variant={
                              evidenceStatusVariant[selectedEvidence.status]
                            }
                            size="sm"
                          >
                            {evidenceStatusLabels[selectedEvidence.status]}
                          </Badge>
                        </div>
                        <p className="mt-1 font-mono text-xs text-muted">
                          ID: {selectedEvidence.id}
                        </p>
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={clearSelection}
                        aria-label="Cerrar detalle de evidencia"
                      >
                        <XIcon className="h-4 w-4" />
                      </Button>
                    </div>

                    <dl className="grid grid-cols-2 gap-3 text-xs">
                      <div
                        className={surfacePanelStyles({
                          tone: "tinted",
                          className: "p-3",
                        })}
                      >
                        <dt className="text-muted">Monto reportado</dt>
                        <dd className="mt-1 text-base font-bold text-foreground tabular-nums">
                          {selectedEvidence.currency}{" "}
                          {formatEvidenceAmount(selectedEvidence)}
                        </dd>
                      </div>
                      <div
                        className={surfacePanelStyles({
                          tone: "tinted",
                          className: "p-3",
                        })}
                      >
                        <dt className="text-muted">Referencia</dt>
                        <dd className="mt-1 truncate font-mono text-sm font-bold text-foreground">
                          {selectedEvidence.reference}
                        </dd>
                      </div>
                    </dl>

                    {selectedEvidence.status === "APPROVED" ? (
                      <div className="rounded-ui border border-success/40 bg-surface p-3 text-xs text-success">
                        Aprobada el{" "}
                        {selectedEvidence.approvedAt
                          ? formatDateTime(selectedEvidence.approvedAt)
                          : "—"}
                        . La orden vinculada fue marcada como PAID.
                      </div>
                    ) : selectedEvidence.status === "REJECTED" ? (
                      <div className="rounded-ui border border-danger/40 bg-surface p-3 text-xs text-danger">
                        Esta evidencia fue rechazada y notificada al cliente.
                      </div>
                    ) : canWriteSales ? (
                      <div className="space-y-4">
                        <div className="space-y-3 rounded-ui border border-primary-line bg-primary-soft/20 p-4">
                          <p className="text-xs font-bold text-primary-strong uppercase">
                            Aprobar y conciliar pago
                          </p>
                          <div>
                            <Label htmlFor="approve-intent-id">
                              ID del intento de pago (paymentIntentId)
                            </Label>
                            <Input
                              id="approve-intent-id"
                              placeholder="pi_..."
                              value={approveIntentId}
                              onChange={(event) =>
                                setApproveIntentId(event.target.value)
                              }
                              className="mt-1.5"
                            />
                          </div>
                          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                            <div>
                              <Label htmlFor="approve-amount">
                                Monto verificado ({selectedEvidence.currency})
                              </Label>
                              <Input
                                id="approve-amount"
                                value={approveAmount}
                                onChange={(event) =>
                                  setApproveAmount(event.target.value)
                                }
                                className="mt-1.5"
                              />
                            </div>
                            <div>
                              <Label htmlFor="approve-reference">
                                Referencia verificada
                              </Label>
                              <Input
                                id="approve-reference"
                                value={approveReference}
                                onChange={(event) =>
                                  setApproveReference(event.target.value)
                                }
                                className="mt-1.5"
                              />
                            </div>
                          </div>
                          <Button
                            variant="primary"
                            size="sm"
                            fullWidth
                            disabled={submittingReview}
                            onClick={handleApproveEvidence}
                          >
                            <CheckCircleIcon className="h-3.5 w-3.5" />
                            {submittingReview
                              ? "Procesando…"
                              : "Aprobar transferencia y marcar PAID"}
                          </Button>
                        </div>

                        <div className="space-y-3 rounded-ui border border-danger/35 bg-surface p-4">
                          <p className="text-xs font-bold text-danger uppercase">
                            Rechazar comprobante
                          </p>
                          <div>
                            <Label htmlFor="reject-reason">
                              Motivo para el cliente (opcional)
                            </Label>
                            <Textarea
                              id="reject-reason"
                              rows={2}
                              placeholder="Ej. El monto transferido no coincide o la referencia es ilegible."
                              value={rejectReason}
                              onChange={(event) =>
                                setRejectReason(event.target.value)
                              }
                              className="mt-1.5"
                            />
                          </div>
                          <Button
                            variant="outline"
                            size="sm"
                            fullWidth
                            disabled={submittingReview}
                            onClick={handleRejectEvidence}
                            className="border-danger/50 text-danger hover:border-danger hover:bg-danger/10 hover:text-danger"
                          >
                            <BanIcon className="h-3.5 w-3.5" />
                            {submittingReview
                              ? "Procesando…"
                              : "Rechazar evidencia"}
                          </Button>
                        </div>
                      </div>
                    ) : (
                      <p className="text-xs text-muted">
                        Necesitas el permiso{" "}
                        <span className="font-mono">sales:write</span> para
                        aprobar o rechazar evidencias.
                      </p>
                    )}
                  </Card>
                )}
              </div>
            </div>
          )}

          {totalPages > 1 ? (
            <Pagination
              page={page}
              totalPages={totalPages}
              onPrevious={goToPreviousPage}
              onNext={goToNextPage}
            />
          ) : null}
        </div>
      ) : (
        <Card padding="md" className="space-y-5">
          <div className="flex flex-wrap items-start justify-between gap-2 border-b border-line pb-4">
            <div>
              <h2 className="font-display text-2xl text-foreground">
                Configuración de cobros de la empresa
              </h2>
              <p className="mt-1 text-xs leading-5 text-muted">
                Estos datos se muestran al cliente al iniciar una transferencia
                y generan automáticamente el enlace de WhatsApp (`wa.me`).
              </p>
            </div>
            <Badge variant={canEditSettings ? "primary" : "neutral"} size="sm">
              <ShieldIcon className="h-3.5 w-3.5" />
              {canEditSettings ? "Editable por Admin" : "Solo lectura"}
            </Badge>
          </div>

          {settingsLoading ? (
            <StateCard
              tone="primary"
              title="Cargando ajustes de cobro"
              message="Obteniendo configuración bancaria y de WhatsApp…"
            />
          ) : (
            <form
              onSubmit={handleSavePaymentSettings}
              className="grid grid-cols-1 gap-4 sm:grid-cols-2"
            >
              <div>
                <Label htmlFor="settings-whatsapp">Número de WhatsApp</Label>
                <Input
                  id="settings-whatsapp"
                  placeholder="+593991234567"
                  disabled={!canEditSettings}
                  value={whatsappNumber}
                  onChange={(event) => setWhatsappNumber(event.target.value)}
                  className="mt-1.5"
                />
              </div>

              <div>
                <Label htmlFor="settings-bank">Banco</Label>
                <Input
                  id="settings-bank"
                  placeholder="Banco Pichincha / Guayaquil / Produbanco"
                  disabled={!canEditSettings}
                  value={bankForm.bankName}
                  onChange={(event) =>
                    updateBankField("bankName", event.target.value)
                  }
                  className="mt-1.5"
                />
              </div>

              <div>
                <Label htmlFor="settings-account-type">Tipo de cuenta</Label>
                <Input
                  id="settings-account-type"
                  placeholder="Ahorros / Corriente"
                  disabled={!canEditSettings}
                  value={bankForm.accountType}
                  onChange={(event) =>
                    updateBankField("accountType", event.target.value)
                  }
                  className="mt-1.5"
                />
              </div>

              <div>
                <Label htmlFor="settings-account-number">
                  Número de cuenta
                </Label>
                <Input
                  id="settings-account-number"
                  placeholder="2200123456"
                  disabled={!canEditSettings}
                  value={bankForm.accountNumber}
                  onChange={(event) =>
                    updateBankField("accountNumber", event.target.value)
                  }
                  className="mt-1.5"
                />
              </div>

              <div>
                <Label htmlFor="settings-holder">Titular de la cuenta</Label>
                <Input
                  id="settings-holder"
                  placeholder="Nombre o razón social"
                  disabled={!canEditSettings}
                  value={bankForm.accountHolder}
                  onChange={(event) =>
                    updateBankField("accountHolder", event.target.value)
                  }
                  className="mt-1.5"
                />
              </div>

              <div>
                <Label htmlFor="settings-tax-id">Cédula / RUC</Label>
                <Input
                  id="settings-tax-id"
                  placeholder="1790012345001"
                  disabled={!canEditSettings}
                  value={bankForm.taxId}
                  onChange={(event) =>
                    updateBankField("taxId", event.target.value)
                  }
                  className="mt-1.5"
                />
              </div>

              <div className="sm:col-span-2">
                <Label htmlFor="settings-qr">
                  URL de imagen QR (Deuna / Banca móvil, opcional)
                </Label>
                <Input
                  id="settings-qr"
                  type="url"
                  placeholder="https://cdn.tudominio.com/qr-deuna.png"
                  disabled={!canEditSettings}
                  value={bankForm.qrUrl}
                  onChange={(event) =>
                    updateBankField("qrUrl", event.target.value)
                  }
                  className="mt-1.5"
                />
              </div>

              <div className="sm:col-span-2">
                <Label htmlFor="settings-instructions">
                  Instrucciones adicionales para el cliente
                </Label>
                <Textarea
                  id="settings-instructions"
                  rows={2}
                  placeholder="Incluye el número de orden en la referencia y envía el comprobante por WhatsApp."
                  disabled={!canEditSettings}
                  value={bankForm.instructions}
                  onChange={(event) =>
                    updateBankField("instructions", event.target.value)
                  }
                  className="mt-1.5"
                />
              </div>

              {canEditSettings ? (
                <div className="flex justify-end border-t border-line pt-4 sm:col-span-2">
                  <Button
                    type="submit"
                    variant="primary"
                    size="sm"
                    disabled={savingSettings}
                  >
                    <CheckCircleIcon className="h-3.5 w-3.5" />
                    {savingSettings
                      ? "Guardando ajustes…"
                      : "Guardar configuración de cobro"}
                  </Button>
                </div>
              ) : null}
            </form>
          )}
        </Card>
      )}
    </section>
  );
}
