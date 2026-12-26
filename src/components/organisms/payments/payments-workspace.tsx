"use client";

import { useEffect, useState } from "react";
import { Badge } from "@/components/atoms/badge";
import { Button } from "@/components/atoms/button";
import { Card } from "@/components/atoms/card";
import {
  AlertTriangleIcon,
  BanIcon,
  BuildingIcon,
  CheckCircleIcon,
  CreditCardIcon,
  FileTextIcon,
  ImageIcon,
  PackageIcon,
  PlusIcon,
  RefreshIcon,
  ShieldIcon,
  StarIcon,
  TrashIcon,
  UploadIcon,
  XIcon,
} from "@/components/atoms/icons";
import { Input } from "@/components/atoms/input";
import { Label } from "@/components/atoms/label";
import { Select } from "@/components/atoms/select";
import { Textarea } from "@/components/atoms/textarea";
import { ConfirmDialog } from "@/components/molecules/confirm-dialog";
import { KpiCard } from "@/components/molecules/kpi-card";
import { Pagination } from "@/components/molecules/pagination";
import { StateCard } from "@/components/molecules/state-card";
import { TenantShippingAddressPanel } from "@/components/organisms/payments/tenant-shipping-address-panel";
import {
  bankAccountTypeLabels,
  evidenceStatusLabels,
  formatEvidenceAmount,
  usePaymentsWorkspace,
} from "@/hooks/payments/use-payments-workspace";
import { resolveBankIconFullUrl } from "@/lib/payments/ecuador-banks";
import { extractPaymentEvidenceReceipt } from "@/lib/payments/receipt-evidence";
import { cn } from "@/lib/ui/cn";
import { surfacePanelStyles, type BadgeVariant } from "@/lib/ui/variants";
import type { BankAccountType, PaymentEvidenceStatus } from "@/types/api";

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
    ecuadorBanks,
    whatsappNumber,
    setWhatsappNumber,
    generalInstructions,
    setGeneralInstructions,
    bankAccounts,
    uploadingQrKey,
    addBankAccount,
    selectBankCode,
    removeBankAccount,
    updateBankAccountField,
    setPrimaryBankAccount,
    handleUploadQrImage,
    handleSavePaymentSettings,
    refresh,
    goToPreviousPage,
    goToNextPage,
  } = usePaymentsWorkspace();

  const [lightboxUrl, setLightboxUrl] = useState<string | null>(null);
  const [failedPreviewUrl, setFailedPreviewUrl] = useState<string | null>(null);
  const [confirmRejectOpen, setConfirmRejectOpen] = useState(false);

  useEffect(() => {
    if (!lightboxUrl) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setLightboxUrl(null);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [lightboxUrl]);

  const selectedReceipt = selectedEvidence
    ? extractPaymentEvidenceReceipt(selectedEvidence)
    : null;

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
          <>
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
            <Button
              role="tab"
              aria-selected={activeTab === "shipping"}
              variant={activeTab === "shipping" ? "primary" : "outline"}
              size="sm"
              onClick={() => setActiveTab("shipping")}
            >
              <PackageIcon className="h-3.5 w-3.5" />
              Dirección de despacho
            </Button>
          </>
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
                  const receipt = extractPaymentEvidenceReceipt(evidence);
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
                        <div className="flex shrink-0 flex-wrap items-center justify-end gap-1.5">
                          {receipt.url ? (
                            <Badge variant="primary" size="sm">
                              Comprobante
                            </Badge>
                          ) : null}
                          <Badge
                            variant={evidenceStatusVariant[evidence.status]}
                            size="sm"
                          >
                            {evidenceStatusLabels[evidence.status]}
                          </Badge>
                        </div>
                      </div>

                      <p className="mt-2 line-clamp-2 text-xs text-foreground/85">
                        {receipt.cleanSubject}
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

                    {selectedReceipt?.url ? (
                      <div className="space-y-2.5 rounded-ui border border-line bg-background/40 p-3">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-1.5 text-xs font-semibold text-foreground">
                            <ImageIcon className="h-3.5 w-3.5 text-primary-strong" />
                            <span>Comprobante adjunto</span>
                          </div>
                          <div className="flex items-center gap-2">
                            {!selectedReceipt.isPdf ? (
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={() =>
                                  setLightboxUrl(selectedReceipt.url)
                                }
                              >
                                Ampliar
                              </Button>
                            ) : null}
                            <a
                              href={selectedReceipt.url}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex min-h-8 items-center justify-center rounded-ui border border-primary-line bg-primary-soft/50 px-2.5 py-1 text-xs font-semibold text-primary-strong transition-colors hover:bg-primary-soft"
                            >
                              Abrir original
                            </a>
                          </div>
                        </div>

                        {selectedReceipt.isPdf ? (
                          <div className="flex items-center gap-2 rounded-ui border border-line bg-surface p-3 text-xs text-muted">
                            <FileTextIcon className="h-4 w-4 shrink-0 text-primary-strong" />
                            <span>
                              Comprobante en formato PDF. Ábrelo en una nueva
                              pestaña para verificarlo antes de aprobar.
                            </span>
                          </div>
                        ) : failedPreviewUrl === selectedReceipt.url ? (
                          <p className="rounded-ui border border-line bg-surface p-3 text-xs text-muted">
                            No se pudo previsualizar la imagen directamente. Usa
                            &ldquo;Abrir original&rdquo; para revisarla.
                          </p>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setLightboxUrl(selectedReceipt.url)}
                            aria-label="Ampliar imagen del comprobante"
                            className="block w-full overflow-hidden rounded-ui border border-line bg-surface p-1.5 transition-opacity hover:opacity-90"
                          >
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={selectedReceipt.url}
                              alt={`Comprobante de transferencia ${selectedEvidence.reference}`}
                              onError={() =>
                                setFailedPreviewUrl(selectedReceipt.url)
                              }
                              className="mx-auto max-h-56 w-full rounded-sm object-contain"
                            />
                          </button>
                        )}
                      </div>
                    ) : (
                      <p className="rounded-ui border border-dashed border-line bg-background/30 px-3 py-2 text-xs text-muted">
                        Sin imagen de comprobante adjunta (registro manual o
                        notificación bancaria por texto).
                      </p>
                    )}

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
                            onClick={() => setConfirmRejectOpen(true)}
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
      ) : activeTab === "shipping" ? (
        <TenantShippingAddressPanel
          tenantId={isSuperAdmin ? effectiveTenantId : undefined}
          canEdit={canEditSettings}
        />
      ) : (
        <Card padding="md" className="space-y-5">
          <div className="flex flex-wrap items-start justify-between gap-2 border-b border-line pb-4">
            <div>
              <h2 className="font-display text-2xl text-foreground">
                Configuración de cobros de la empresa
              </h2>
              <p className="mt-1 text-xs leading-5 text-muted">
                Configura el WhatsApp oficial, múltiples cuentas bancarias y
                códigos QR Deuna. El cliente elegirá a qué banco transferir en
                el checkout.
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
            <form onSubmit={handleSavePaymentSettings} className="space-y-6">
              <div className="grid grid-cols-1 gap-4 rounded-ui border border-line bg-primary-soft/15 p-4 sm:grid-cols-2">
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
                  <p className="mt-1 text-[11px] text-muted">
                    Usado para generar el enlace automático de confirmación por
                    WhatsApp.
                  </p>
                </div>

                <div>
                  <Label htmlFor="settings-general-instructions">
                    Instrucciones generales de transferencia
                  </Label>
                  <Textarea
                    id="settings-general-instructions"
                    rows={2}
                    placeholder="Incluye el número de orden en la referencia y envía el comprobante por WhatsApp."
                    disabled={!canEditSettings}
                    value={generalInstructions}
                    onChange={(event) =>
                      setGeneralInstructions(event.target.value)
                    }
                    className="mt-1.5"
                  />
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-bold text-foreground">
                      Cuentas bancarias y QR Deuna ({bankAccounts.length})
                    </h3>
                    <p className="text-xs text-muted">
                      Las cuentas activas aparecen en la tienda; la cuenta
                      principal se muestra primero.
                    </p>
                  </div>

                  {canEditSettings ? (
                    <div className="flex flex-wrap items-center gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => addBankAccount("AHORROS")}
                      >
                        <PlusIcon className="h-3.5 w-3.5" />
                        Agregar cuenta bancaria
                      </Button>
                      <Button
                        type="button"
                        variant="secondary"
                        size="sm"
                        onClick={() => addBankAccount("DEUNA_QR")}
                      >
                        <CreditCardIcon className="h-3.5 w-3.5" />
                        Agregar QR Deuna
                      </Button>
                    </div>
                  ) : null}
                </div>

                {bankAccounts.length === 0 ? (
                  <StateCard
                    tone="default"
                    title="Sin cuentas bancarias configuradas"
                    message="Agrega al menos una cuenta bancaria o QR Deuna para que los clientes puedan pagarte por transferencia."
                  />
                ) : (
                  <div className="space-y-4">
                    {bankAccounts.map((account, index) => {
                      const isDeuna = account.accountType === "DEUNA_QR";
                      const isUploadingQr = uploadingQrKey === account.localKey;

                      return (
                        <div
                          key={account.localKey}
                          className={cn(
                            "space-y-4 rounded-ui border p-4 transition-colors",
                            account.isPrimary
                              ? "border-primary bg-primary-soft/20"
                              : "border-line bg-surface",
                            !account.isActive && "opacity-75",
                          )}
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-3">
                            <div className="flex flex-wrap items-center gap-2.5">
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img
                                src={resolveBankIconFullUrl(
                                  account.bankIconUrl,
                                )}
                                alt={account.bankName || "Banco"}
                                className="h-9 w-9 shrink-0 rounded-ui border border-line bg-white object-contain"
                              />
                              <div className="flex flex-wrap items-center gap-1.5">
                                <span className="text-xs font-bold tracking-wider text-muted uppercase">
                                  Cuenta #{index + 1}
                                </span>
                                {account.bankName ? (
                                  <span className="text-sm font-semibold text-foreground">
                                    {account.bankName}
                                  </span>
                                ) : null}
                              </div>
                              <Badge
                                variant={isDeuna ? "accent" : "primary"}
                                size="sm"
                              >
                                {bankAccountTypeLabels[account.accountType]}
                              </Badge>
                              {account.isPrimary ? (
                                <Badge variant="success" size="sm">
                                  <StarIcon className="h-3 w-3" />
                                  Principal
                                </Badge>
                              ) : null}
                              {!account.isActive ? (
                                <Badge variant="neutral" size="sm">
                                  Inactiva
                                </Badge>
                              ) : null}
                            </div>

                            {canEditSettings ? (
                              <div className="flex flex-wrap items-center gap-2">
                                {!account.isPrimary ? (
                                  <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    onClick={() =>
                                      setPrimaryBankAccount(account.localKey)
                                    }
                                  >
                                    <StarIcon className="h-3.5 w-3.5" />
                                    Marcar principal
                                  </Button>
                                ) : null}

                                <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-ui border border-line bg-surface px-2.5 py-1.5 text-xs font-medium text-foreground">
                                  <input
                                    type="checkbox"
                                    checked={account.isActive}
                                    onChange={(event) =>
                                      updateBankAccountField(
                                        account.localKey,
                                        "isActive",
                                        event.target.checked,
                                      )
                                    }
                                    className="h-3.5 w-3.5 cursor-pointer accent-primary"
                                  />
                                  Activa
                                </label>

                                <Button
                                  type="button"
                                  variant="ghost"
                                  size="icon"
                                  aria-label={`Eliminar cuenta ${index + 1}`}
                                  onClick={() =>
                                    removeBankAccount(account.localKey)
                                  }
                                  className="text-danger hover:bg-danger/10 hover:text-danger"
                                >
                                  <TrashIcon className="h-4 w-4" />
                                </Button>
                              </div>
                            ) : null}
                          </div>

                          <div className="space-y-2">
                            <Label>Institución financiera (Ecuador)</Label>
                            <div
                              role="group"
                              aria-label={`Seleccionar banco para cuenta ${index + 1}`}
                              className="grid grid-cols-2 gap-2 sm:grid-cols-4"
                            >
                              {ecuadorBanks.map((bank) => {
                                const selected = account.bankCode === bank.code;
                                return (
                                  <button
                                    key={bank.code}
                                    type="button"
                                    disabled={!canEditSettings}
                                    aria-pressed={selected}
                                    onClick={() =>
                                      selectBankCode(
                                        account.localKey,
                                        bank.code,
                                      )
                                    }
                                    className={cn(
                                      "flex items-center gap-2 rounded-ui border px-2.5 py-2 text-left text-xs font-semibold transition-colors",
                                      selected
                                        ? "border-primary bg-primary-soft/45 text-foreground shadow-low"
                                        : "border-line bg-surface text-muted hover:border-primary-line hover:text-foreground",
                                      !canEditSettings &&
                                        "cursor-not-allowed opacity-70",
                                    )}
                                  >
                                    {/* eslint-disable-next-line @next/next/no-img-element */}
                                    <img
                                      src={resolveBankIconFullUrl(bank.iconUrl)}
                                      alt={bank.name}
                                      className="h-6 w-6 shrink-0 rounded-md object-contain"
                                    />
                                    <span className="truncate">
                                      {bank.name}
                                    </span>
                                  </button>
                                );
                              })}
                            </div>
                          </div>

                          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
                            <div>
                              <Label htmlFor={`bank-name-${account.localKey}`}>
                                Nombre visible del banco o billetera
                              </Label>
                              <Input
                                id={`bank-name-${account.localKey}`}
                                placeholder={
                                  isDeuna
                                    ? "Deuna!"
                                    : account.bankCode === "OTRO"
                                      ? "Ej. Cooperativa JEP / Banco Bolivariano"
                                      : "Banco Pichincha / Produbanco / Pacífico"
                                }
                                disabled={!canEditSettings}
                                value={account.bankName}
                                onChange={(event) =>
                                  updateBankAccountField(
                                    account.localKey,
                                    "bankName",
                                    event.target.value,
                                  )
                                }
                                className="mt-1.5"
                              />
                            </div>

                            <div>
                              <Label htmlFor={`bank-type-${account.localKey}`}>
                                Tipo de cuenta
                              </Label>
                              <Select
                                id={`bank-type-${account.localKey}`}
                                tone="default"
                                controlSize="sm"
                                disabled={!canEditSettings}
                                value={account.accountType}
                                onChange={(event) =>
                                  updateBankAccountField(
                                    account.localKey,
                                    "accountType",
                                    event.target.value as BankAccountType,
                                  )
                                }
                                className="mt-1.5"
                              >
                                <option value="AHORROS">
                                  Cuenta de ahorros
                                </option>
                                <option value="CORRIENTE">
                                  Cuenta corriente
                                </option>
                                <option value="DEUNA_QR">
                                  QR Deuna / Billetera
                                </option>
                                <option value="OTRO">Otro método</option>
                              </Select>
                            </div>

                            <div>
                              <Label
                                htmlFor={`bank-number-${account.localKey}`}
                              >
                                {isDeuna
                                  ? "Celular / Cuenta Deuna"
                                  : "Número de cuenta"}
                              </Label>
                              <Input
                                id={`bank-number-${account.localKey}`}
                                placeholder={
                                  isDeuna ? "0991234567" : "2200123456"
                                }
                                disabled={!canEditSettings}
                                value={account.accountNumber}
                                onChange={(event) =>
                                  updateBankAccountField(
                                    account.localKey,
                                    "accountNumber",
                                    event.target.value,
                                  )
                                }
                                className="mt-1.5"
                              />
                            </div>

                            <div>
                              <Label
                                htmlFor={`bank-holder-${account.localKey}`}
                              >
                                Titular de la cuenta
                              </Label>
                              <Input
                                id={`bank-holder-${account.localKey}`}
                                placeholder="Nombre o razón social"
                                disabled={!canEditSettings}
                                value={account.accountHolder}
                                onChange={(event) =>
                                  updateBankAccountField(
                                    account.localKey,
                                    "accountHolder",
                                    event.target.value,
                                  )
                                }
                                className="mt-1.5"
                              />
                            </div>

                            <div>
                              <Label htmlFor={`bank-tax-${account.localKey}`}>
                                Cédula / RUC (opcional)
                              </Label>
                              <Input
                                id={`bank-tax-${account.localKey}`}
                                placeholder="1790012345001"
                                disabled={!canEditSettings}
                                value={account.taxId}
                                onChange={(event) =>
                                  updateBankAccountField(
                                    account.localKey,
                                    "taxId",
                                    event.target.value,
                                  )
                                }
                                className="mt-1.5"
                              />
                            </div>

                            <div>
                              <Label htmlFor={`bank-email-${account.localKey}`}>
                                Correo para comprobantes (opcional)
                              </Label>
                              <Input
                                id={`bank-email-${account.localKey}`}
                                type="email"
                                placeholder="pagos@tuempresa.com"
                                disabled={!canEditSettings}
                                value={account.email}
                                onChange={(event) =>
                                  updateBankAccountField(
                                    account.localKey,
                                    "email",
                                    event.target.value,
                                  )
                                }
                                className="mt-1.5"
                              />
                            </div>

                            <div className="sm:col-span-2 lg:col-span-2">
                              <Label htmlFor={`bank-qr-${account.localKey}`}>
                                URL de imagen QR (Deuna / Banca móvil, opcional)
                              </Label>
                              <div className="mt-1.5 flex flex-col gap-2 sm:flex-row">
                                <Input
                                  id={`bank-qr-${account.localKey}`}
                                  type="url"
                                  placeholder="https://cdn.tudominio.com/qr-deuna.png"
                                  disabled={!canEditSettings}
                                  value={account.qrImageUrl}
                                  onChange={(event) =>
                                    updateBankAccountField(
                                      account.localKey,
                                      "qrImageUrl",
                                      event.target.value,
                                    )
                                  }
                                  className="flex-1"
                                />
                                {canEditSettings ? (
                                  <label className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-ui border border-line bg-surface px-3 py-2 text-xs font-semibold text-foreground transition-colors hover:border-primary-line hover:bg-primary-soft/30">
                                    <UploadIcon className="h-3.5 w-3.5" />
                                    {isUploadingQr ? "Subiendo…" : "Subir QR"}
                                    <input
                                      type="file"
                                      accept="image/png,image/jpeg,image/webp"
                                      disabled={isUploadingQr}
                                      className="sr-only"
                                      onChange={(event) => {
                                        const file =
                                          event.target.files?.[0] ?? null;
                                        event.target.value = "";
                                        void handleUploadQrImage(
                                          account.localKey,
                                          file,
                                        );
                                      }}
                                    />
                                  </label>
                                ) : null}
                              </div>
                            </div>

                            <div className="flex items-end">
                              {account.qrImageUrl ? (
                                <div className="flex items-center gap-3 rounded-ui border border-line bg-surface p-2">
                                  {/* eslint-disable-next-line @next/next/no-img-element */}
                                  <img
                                    src={account.qrImageUrl}
                                    alt={`QR de ${account.bankName || "cuenta"}`}
                                    className="h-14 w-14 rounded-ui border border-line bg-white object-contain"
                                  />
                                  <span className="text-[11px] font-medium text-muted">
                                    Vista previa QR
                                  </span>
                                </div>
                              ) : null}
                            </div>

                            <div className="sm:col-span-2 lg:col-span-3">
                              <Label
                                htmlFor={`bank-instructions-${account.localKey}`}
                              >
                                Nota específica de esta cuenta (opcional)
                              </Label>
                              <Input
                                id={`bank-instructions-${account.localKey}`}
                                placeholder="Ej. Escanea el QR desde la app Deuna y coloca tu número de orden."
                                disabled={!canEditSettings}
                                value={account.instructions}
                                onChange={(event) =>
                                  updateBankAccountField(
                                    account.localKey,
                                    "instructions",
                                    event.target.value,
                                  )
                                }
                                className="mt-1.5"
                              />
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {canEditSettings ? (
                <div className="flex justify-end border-t border-line pt-4">
                  <Button
                    type="submit"
                    variant="primary"
                    size="sm"
                    disabled={savingSettings || uploadingQrKey !== null}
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
      <ConfirmDialog
        open={confirmRejectOpen && Boolean(selectedEvidence)}
        title="¿Rechazar comprobante de transferencia?"
        description={
          selectedEvidence
            ? `Se rechazará la evidencia Ref. ${selectedEvidence.reference} (${selectedEvidence.currency} ${formatEvidenceAmount(selectedEvidence)}) y se notificará al cliente.`
            : ""
        }
        confirmLabel="Sí, rechazar comprobante"
        tone="danger"
        busy={submittingReview}
        onCancel={() => setConfirmRejectOpen(false)}
        onConfirm={async () => {
          setConfirmRejectOpen(false);
          await handleRejectEvidence();
        }}
      />

      {lightboxUrl ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Vista ampliada del comprobante"
          className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/70 p-4 backdrop-blur-[1px]"
        >
          <button
            type="button"
            aria-label="Cerrar vista ampliada"
            onClick={() => setLightboxUrl(null)}
            className="fixed inset-0 cursor-default"
          />
          <div className="relative z-10 flex max-h-[90dvh] w-full max-w-3xl flex-col overflow-hidden rounded-ui border border-line bg-surface shadow-low">
            <div className="flex items-center justify-between gap-2 border-b border-line px-4 py-3">
              <p className="text-sm font-bold text-foreground">
                Comprobante de transferencia
                {selectedEvidence ? ` · Ref. ${selectedEvidence.reference}` : ""}
              </p>
              <div className="flex items-center gap-2">
                <a
                  href={lightboxUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex min-h-8 items-center justify-center rounded-ui border border-line bg-surface px-2.5 py-1 text-xs font-semibold text-foreground hover:bg-primary-soft/30"
                >
                  Abrir original
                </a>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() => setLightboxUrl(null)}
                  aria-label="Cerrar comprobante ampliado"
                >
                  <XIcon className="h-4 w-4" />
                </Button>
              </div>
            </div>
            <div className="overflow-auto bg-background/60 p-4">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={lightboxUrl}
                alt="Comprobante de transferencia ampliado"
                className="mx-auto max-h-[75dvh] w-auto rounded-ui object-contain"
              />
            </div>
          </div>
        </div>
      ) : null}
    </section>
  );
}
