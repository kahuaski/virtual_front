"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useAuth } from "@/hooks/auth/use-auth";
import {
  reportUnexpectedError,
  showGlobalSuccess,
  showGlobalValidationAlert,
} from "@/lib/ui/alerts";
import { paymentsService } from "@/services/payments.service";
import { tenantsService } from "@/services/tenants.service";
import type {
  PaymentEvidence,
  PaymentEvidenceStatus,
  Tenant,
} from "@/types/api";

const PAGE_LIMIT = 15;

export type PaymentsWorkspaceTab = "evidences" | "settings";

export const evidenceStatusLabels: Record<PaymentEvidenceStatus, string> = {
  UNMATCHED: "Sin emparejar",
  MATCHED: "Emparejada",
  APPROVED: "Aprobada",
  REJECTED: "Rechazada",
};

export interface BankDetailsFormState {
  bankName: string;
  accountType: string;
  accountNumber: string;
  accountHolder: string;
  taxId: string;
  qrUrl: string;
  instructions: string;
}

function asString(value: unknown): string {
  return typeof value === "string" ? value : "";
}

function extractBankForm(
  bankDetails: Record<string, unknown>,
): BankDetailsFormState {
  return {
    bankName: asString(bankDetails.bankName ?? bankDetails.bank),
    accountType: asString(bankDetails.accountType),
    accountNumber: asString(bankDetails.accountNumber ?? bankDetails.account),
    accountHolder: asString(bankDetails.accountHolder ?? bankDetails.holder),
    taxId: asString(bankDetails.taxId ?? bankDetails.identification),
    qrUrl: asString(bankDetails.qrUrl ?? bankDetails.deunaQrUrl),
    instructions: asString(bankDetails.instructions),
  };
}

export function formatEvidenceAmount(evidence: PaymentEvidence): string {
  if (evidence.amount) {
    return evidence.amount;
  }
  return (evidence.amountCents / 100).toFixed(2);
}

export function usePaymentsWorkspace() {
  const { user, hasPermission } = useAuth();
  const isSuperAdmin = user?.role === "SUPER_ADMIN";
  const canWriteSales = hasPermission("sales:write");
  const canReadSettings = hasPermission("settings:read");
  const canEditSettings =
    canReadSettings && (isSuperAdmin || user?.role === "TENANT_ADMIN");

  const [activeTab, setActiveTab] = useState<PaymentsWorkspaceTab>("evidences");
  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [selectedTenantId, setSelectedTenantId] = useState(
    user?.tenantId ?? "",
  );

  const [statusFilter, setStatusFilter] = useState<
    PaymentEvidenceStatus | "ALL"
  >("ALL");
  const [items, setItems] = useState<PaymentEvidence[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  // Selected evidence review panel
  const [selectedEvidenceId, setSelectedEvidenceId] = useState<string | null>(
    null,
  );
  const [approveIntentId, setApproveIntentId] = useState("");
  const [approveAmount, setApproveAmount] = useState("");
  const [approveReference, setApproveReference] = useState("");
  const [rejectReason, setRejectReason] = useState("");
  const [submittingReview, setSubmittingReview] = useState(false);

  // Manual record evidence panel
  const [recordOpen, setRecordOpen] = useState(false);
  const [recFrom, setRecFrom] = useState("");
  const [recSubject, setRecSubject] = useState("Comprobante de transferencia");
  const [recAmount, setRecAmount] = useState("");
  const [recCurrency, setRecCurrency] = useState("USD");
  const [recReference, setRecReference] = useState("");
  const [recPaymentIntentId, setRecPaymentIntentId] = useState("");
  const [recordingEvidence, setRecordingEvidence] = useState(false);

  // Tenant payment settings
  const [settingsLoadedKey, setSettingsLoadedKey] = useState<string | null>(
    null,
  );
  const [savingSettings, setSavingSettings] = useState(false);
  const [whatsappNumber, setWhatsappNumber] = useState("");
  const [rawBankDetails, setRawBankDetails] = useState<Record<string, unknown>>(
    {},
  );
  const [bankForm, setBankForm] = useState<BankDetailsFormState>({
    bankName: "",
    accountType: "",
    accountNumber: "",
    accountHolder: "",
    taxId: "",
    qrUrl: "",
    instructions: "",
  });

  const effectiveTenantId = isSuperAdmin
    ? selectedTenantId
    : (user?.tenantId ?? "");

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
          setSelectedTenantId(
            (current) => current || response.items[0]?.id || "",
          );
        }
      })
      .catch((caught: unknown) => {
        if (caught instanceof Error && caught.name === "AbortError") {
          return;
        }
        reportUnexpectedError(caught);
      });

    return () => controller.abort();
  }, [isSuperAdmin]);

  useEffect(() => {
    if (!effectiveTenantId) {
      return;
    }

    const controller = new AbortController();

    paymentsService
      .listTransferEvidences(
        {
          tenantId: isSuperAdmin ? effectiveTenantId : undefined,
          status: statusFilter === "ALL" ? undefined : statusFilter,
          page,
          limit: PAGE_LIMIT,
        },
        controller.signal,
      )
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
        setError("No se pudieron cargar las evidencias de transferencia.");
        setLoading(false);
      });

    return () => controller.abort();
  }, [effectiveTenantId, isSuperAdmin, page, reloadKey, statusFilter]);

  const currentSettingsKey = effectiveTenantId
    ? `${effectiveTenantId}:${reloadKey}`
    : null;

  useEffect(() => {
    if (!canReadSettings || !effectiveTenantId || !currentSettingsKey) {
      return;
    }

    const controller = new AbortController();

    tenantsService
      .getPaymentSettings(
        isSuperAdmin ? effectiveTenantId : undefined,
        controller.signal,
      )
      .then((settings) => {
        if (!controller.signal.aborted) {
          setWhatsappNumber(settings.whatsappNumber);
          setRawBankDetails(settings.bankDetails ?? {});
          setBankForm(extractBankForm(settings.bankDetails ?? {}));
          setSettingsLoadedKey(currentSettingsKey);
        }
      })
      .catch((caught: unknown) => {
        if (caught instanceof Error && caught.name === "AbortError") {
          return;
        }
        setSettingsLoadedKey(currentSettingsKey);
      });

    return () => controller.abort();
  }, [canReadSettings, currentSettingsKey, effectiveTenantId, isSuperAdmin]);

  const settingsLoading =
    canReadSettings &&
    Boolean(currentSettingsKey) &&
    settingsLoadedKey !== currentSettingsKey;

  const selectedEvidence = useMemo(
    () => items.find((item) => item.id === selectedEvidenceId) ?? null,
    [items, selectedEvidenceId],
  );

  const selectEvidence = useCallback((evidence: PaymentEvidence) => {
    setSelectedEvidenceId(evidence.id);
    setApproveIntentId(evidence.paymentIntentId ?? "");
    setApproveAmount(formatEvidenceAmount(evidence));
    setApproveReference(evidence.reference);
    setRejectReason("");
  }, []);

  const clearSelection = useCallback(() => {
    setSelectedEvidenceId(null);
  }, []);

  const stats = useMemo(() => {
    const pendingCount = items.filter(
      (item) => item.status === "UNMATCHED" || item.status === "MATCHED",
    ).length;
    const approvedCount = items.filter(
      (item) => item.status === "APPROVED",
    ).length;
    const rejectedCount = items.filter(
      (item) => item.status === "REJECTED",
    ).length;

    return {
      total,
      pendingCount,
      approvedCount,
      rejectedCount,
    };
  }, [items, total]);

  const totalPages = Math.max(1, Math.ceil(total / PAGE_LIMIT));

  const refresh = useCallback(() => {
    setLoading(true);
    setError(null);
    setReloadKey((current) => current + 1);
  }, []);

  const handleApproveEvidence = useCallback(async () => {
    if (!selectedEvidence || !canWriteSales) {
      return;
    }

    const errors: string[] = [];
    if (!approveIntentId.trim()) {
      errors.push("Indica el ID del intento de pago (paymentIntentId).");
    }
    if (!/^\d+(\.\d{1,2})?$/.test(approveAmount.trim())) {
      errors.push("Ingresa un monto válido (ej. 49.90).");
    }
    if (!approveReference.trim()) {
      errors.push("Ingresa la referencia bancaria verificada.");
    }

    if (errors.length > 0) {
      showGlobalValidationAlert(errors);
      return;
    }

    setSubmittingReview(true);
    try {
      const result = await paymentsService.approveTransferEvidence(
        selectedEvidence.id,
        {
          tenantId: isSuperAdmin ? effectiveTenantId : undefined,
          paymentIntentId: approveIntentId.trim(),
          amount: approveAmount.trim(),
          reference: approveReference.trim(),
        },
      );

      setItems((prev) =>
        prev.map((item) =>
          item.id === result.evidence.id ? result.evidence : item,
        ),
      );
      showGlobalSuccess(
        `Evidencia ${result.evidence.reference} aprobada y orden marcada como PAID.`,
        "Transferencia aprobada",
      );
    } catch (caught) {
      reportUnexpectedError(caught);
    } finally {
      setSubmittingReview(false);
    }
  }, [
    approveAmount,
    approveIntentId,
    approveReference,
    canWriteSales,
    effectiveTenantId,
    isSuperAdmin,
    selectedEvidence,
  ]);

  const handleRejectEvidence = useCallback(async () => {
    if (!selectedEvidence || !canWriteSales) {
      return;
    }

    setSubmittingReview(true);
    try {
      const result = await paymentsService.rejectTransferEvidence(
        selectedEvidence.id,
        {
          tenantId: isSuperAdmin ? effectiveTenantId : undefined,
          reason: rejectReason.trim() || undefined,
        },
      );

      setItems((prev) =>
        prev.map((item) =>
          item.id === result.evidence.id ? result.evidence : item,
        ),
      );
      showGlobalSuccess(
        `Evidencia ${result.evidence.reference} rechazada y cliente notificado.`,
        "Transferencia rechazada",
      );
    } catch (caught) {
      reportUnexpectedError(caught);
    } finally {
      setSubmittingReview(false);
    }
  }, [
    canWriteSales,
    effectiveTenantId,
    isSuperAdmin,
    rejectReason,
    selectedEvidence,
  ]);

  const handleRecordEvidence = useCallback(
    async (event: React.FormEvent) => {
      event.preventDefault();
      if (!canWriteSales || !effectiveTenantId) {
        return;
      }

      const errors: string[] = [];
      if (!recFrom.trim()) {
        errors.push("Indica el remitente o banco.");
      }
      if (!/^\d+(\.\d{1,2})?$/.test(recAmount.trim())) {
        errors.push("Ingresa un monto válido (ej. 25.50).");
      }
      if (!recReference.trim()) {
        errors.push("Ingresa la referencia bancaria.");
      }
      if (!/^[A-Z]{3}$/.test(recCurrency.trim().toUpperCase())) {
        errors.push("La divisa debe tener 3 letras (ej. USD).");
      }

      if (errors.length > 0) {
        showGlobalValidationAlert(errors);
        return;
      }

      setRecordingEvidence(true);
      try {
        const result = await paymentsService.recordTransferEvidence({
          tenantId: isSuperAdmin ? effectiveTenantId : undefined,
          provider: "MANUAL",
          providerMessageId: `manual-${Date.now()}-${recReference.trim()}`,
          from: recFrom.trim(),
          subject: recSubject.trim() || "Comprobante de transferencia",
          receivedAt: new Date().toISOString(),
          amount: recAmount.trim(),
          currency: recCurrency.trim().toUpperCase(),
          reference: recReference.trim(),
          ...(recPaymentIntentId.trim()
            ? { paymentIntentId: recPaymentIntentId.trim() }
            : {}),
        });

        showGlobalSuccess(
          result.duplicate
            ? "La evidencia ya estaba registrada (idempotente)."
            : `Evidencia ${result.evidence.reference} registrada para revisión.`,
          "Evidencia registrada",
        );

        setRecFrom("");
        setRecAmount("");
        setRecReference("");
        setRecPaymentIntentId("");
        setRecordOpen(false);
        refresh();
      } catch (caught) {
        reportUnexpectedError(caught);
      } finally {
        setRecordingEvidence(false);
      }
    },
    [
      canWriteSales,
      effectiveTenantId,
      isSuperAdmin,
      recAmount,
      recCurrency,
      recFrom,
      recPaymentIntentId,
      recReference,
      recSubject,
      refresh,
    ],
  );

  const updateBankField = useCallback(
    (field: keyof BankDetailsFormState, value: string) => {
      setBankForm((prev) => ({ ...prev, [field]: value }));
    },
    [],
  );

  const handleSavePaymentSettings = useCallback(
    async (event: React.FormEvent) => {
      event.preventDefault();
      if (!canEditSettings || !effectiveTenantId) {
        return;
      }

      const trimmedPhone = whatsappNumber.trim();
      if (trimmedPhone.length < 6) {
        showGlobalValidationAlert([
          "El número de WhatsApp debe tener al menos 6 caracteres.",
        ]);
        return;
      }

      setSavingSettings(true);
      try {
        const nextBankDetails: Record<string, unknown> = {
          ...rawBankDetails,
          bankName: bankForm.bankName.trim(),
          accountType: bankForm.accountType.trim(),
          accountNumber: bankForm.accountNumber.trim(),
          accountHolder: bankForm.accountHolder.trim(),
          taxId: bankForm.taxId.trim(),
          qrUrl: bankForm.qrUrl.trim(),
          instructions: bankForm.instructions.trim(),
        };

        const updated = await tenantsService.updatePaymentSettings({
          tenantId: isSuperAdmin ? effectiveTenantId : undefined,
          whatsappNumber: trimmedPhone,
          bankDetails: nextBankDetails,
        });

        setWhatsappNumber(updated.whatsappNumber);
        setRawBankDetails(updated.bankDetails);
        setBankForm(extractBankForm(updated.bankDetails));
        showGlobalSuccess(
          "Configuración de cobros (WhatsApp y datos bancarios) actualizada.",
          "Ajustes guardados",
        );
      } catch (caught) {
        reportUnexpectedError(caught);
      } finally {
        setSavingSettings(false);
      }
    },
    [
      bankForm,
      canEditSettings,
      effectiveTenantId,
      isSuperAdmin,
      rawBankDetails,
      whatsappNumber,
    ],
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
    loading: Boolean(effectiveTenantId) && loading,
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
    toggleRecordOpen: () => setRecordOpen((open) => !open),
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
  };
}
