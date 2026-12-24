"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useAuth } from "@/hooks/auth/use-auth";
import {
  FALLBACK_ECUADOR_BANKS,
  findEcuadorBank,
} from "@/lib/payments/ecuador-banks";
import { validateImageFile } from "@/lib/schemas/create-product-schema";
import {
  reportUnexpectedError,
  showGlobalSuccess,
  showGlobalValidationAlert,
} from "@/lib/ui/alerts";
import { paymentsService } from "@/services/payments.service";
import { productImagesService } from "@/services/product-images.service";
import { tenantsService } from "@/services/tenants.service";
import { useRealtimeResourceVersion } from "@/store/realtime-sync-store";
import type {
  BankAccountType,
  EcuadorBankCode,
  EcuadorBankInfo,
  PaymentEvidence,
  PaymentEvidenceStatus,
  Tenant,
  TenantBankAccount,
  TenantBankAccountInput,
  TenantPaymentSettings,
} from "@/types/api";

const PAGE_LIMIT = 15;
const MAX_BANK_ACCOUNTS = 20;

export type PaymentsWorkspaceTab = "evidences" | "settings" | "shipping";

export const evidenceStatusLabels: Record<PaymentEvidenceStatus, string> = {
  UNMATCHED: "Sin emparejar",
  MATCHED: "Emparejada",
  APPROVED: "Aprobada",
  REJECTED: "Rechazada",
};

export const bankAccountTypeLabels: Record<BankAccountType, string> = {
  AHORROS: "Cuenta de ahorros",
  CORRIENTE: "Cuenta corriente",
  DEUNA_QR: "QR Deuna / Billetera",
  OTRO: "Otro método",
};

export interface BankAccountDraft {
  localKey: string;
  id?: string;
  bankCode: EcuadorBankCode;
  bankName: string;
  bankIconUrl: string;
  brandColor: string;
  accountType: BankAccountType;
  accountNumber: string;
  accountHolder: string;
  taxId: string;
  email: string;
  qrImageUrl: string;
  instructions: string;
  isPrimary: boolean;
  isActive: boolean;
}

let draftCounter = 0;
function nextAccountKey(): string {
  draftCounter += 1;
  return `bank-draft-${draftCounter}`;
}

function asString(value: unknown): string {
  return typeof value === "string" ? value : "";
}

function normalizeLegacyAccountType(raw: unknown): BankAccountType {
  if (typeof raw !== "string") {
    return "AHORROS";
  }
  const upper = raw.trim().toUpperCase();
  if (upper === "CORRIENTE" || upper === "CHECKING") {
    return "CORRIENTE";
  }
  if (upper === "DEUNA" || upper === "DEUNA_QR" || upper === "QR") {
    return "DEUNA_QR";
  }
  if (upper === "OTRO") {
    return "OTRO";
  }
  return "AHORROS";
}

function toBankAccountDraft(
  account: TenantBankAccount,
  catalog: readonly EcuadorBankInfo[],
): BankAccountDraft {
  const bankInfo = findEcuadorBank(
    catalog,
    account.bankCode ??
      (account.accountType === "DEUNA_QR" ? "DEUNA" : account.bankName),
  );
  return {
    localKey: account.id || nextAccountKey(),
    id: account.id,
    bankCode: account.bankCode ?? bankInfo.code,
    bankName: account.bankName,
    bankIconUrl: account.bankIconUrl ?? bankInfo.iconUrl,
    brandColor: account.brandColor ?? bankInfo.brandColor,
    accountType: account.accountType,
    accountNumber: account.accountNumber,
    accountHolder: account.accountHolder,
    taxId: account.taxId ?? "",
    email: account.email ?? "",
    qrImageUrl: account.qrImageUrl ?? "",
    instructions: account.instructions ?? "",
    isPrimary: account.isPrimary,
    isActive: account.isActive,
  };
}

function extractAccountsFromSettings(
  settings: TenantPaymentSettings,
  catalog: readonly EcuadorBankInfo[],
): {
  instructions: string;
  accounts: BankAccountDraft[];
} {
  const topInstructions =
    typeof settings.instructions === "string"
      ? settings.instructions
      : asString(settings.bankDetails?.instructions);

  if (Array.isArray(settings.bankAccounts)) {
    return {
      instructions: topInstructions,
      accounts: settings.bankAccounts.map((acc) =>
        toBankAccountDraft(acc, catalog),
      ),
    };
  }

  const raw = settings.bankDetails ?? {};
  const legacyBankName = asString(raw.bankName ?? raw.bank);
  const legacyNumber = asString(raw.accountNumber ?? raw.account ?? raw.number);

  if (legacyBankName || legacyNumber) {
    const accountType = normalizeLegacyAccountType(raw.accountType ?? raw.type);
    const bankInfo = findEcuadorBank(
      catalog,
      asString(raw.bankCode) ||
        (accountType === "DEUNA_QR" ? "DEUNA" : legacyBankName),
    );
    return {
      instructions: topInstructions,
      accounts: [
        {
          localKey: "acc_primary",
          id: "acc_primary",
          bankCode: bankInfo.code,
          bankName: legacyBankName,
          bankIconUrl: bankInfo.iconUrl,
          brandColor: bankInfo.brandColor,
          accountType,
          accountNumber: legacyNumber,
          accountHolder: asString(raw.accountHolder ?? raw.holder ?? raw.owner),
          taxId: asString(raw.taxId ?? raw.ruc ?? raw.identification),
          email: asString(raw.email),
          qrImageUrl: asString(raw.qrImageUrl ?? raw.qrUrl ?? raw.deunaQrUrl),
          instructions: "",
          isPrimary: true,
          isActive: true,
        },
      ],
    };
  }

  return {
    instructions: topInstructions,
    accounts: [],
  };
}

function createEmptyAccountDraft(
  preset: BankAccountType,
  isPrimary: boolean,
  catalog: readonly EcuadorBankInfo[],
): BankAccountDraft {
  const bankInfo = findEcuadorBank(
    catalog,
    preset === "DEUNA_QR" ? "DEUNA" : "PICHINCHA",
  );
  return {
    localKey: nextAccountKey(),
    bankCode: bankInfo.code,
    bankName: bankInfo.name,
    bankIconUrl: bankInfo.iconUrl,
    brandColor: bankInfo.brandColor,
    accountType: preset,
    accountNumber: "",
    accountHolder: "",
    taxId: "",
    email: "",
    qrImageUrl: "",
    instructions: "",
    isPrimary,
    isActive: true,
  };
}

function isValidHttpUrl(value: string): boolean {
  try {
    const parsed = new URL(value);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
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
  const paymentsSyncVersion = useRealtimeResourceVersion("payments");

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

  // Tenant payment settings (WI-048 + Ecuador banks catalog)
  const [ecuadorBanks, setEcuadorBanks] = useState<readonly EcuadorBankInfo[]>(
    FALLBACK_ECUADOR_BANKS,
  );
  const [settingsLoadedKey, setSettingsLoadedKey] = useState<string | null>(
    null,
  );
  const [savingSettings, setSavingSettings] = useState(false);
  const [whatsappNumber, setWhatsappNumber] = useState("");
  const [generalInstructions, setGeneralInstructions] = useState("");
  const [bankAccounts, setBankAccounts] = useState<BankAccountDraft[]>([]);
  const [uploadingQrKey, setUploadingQrKey] = useState<string | null>(null);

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
  }, [
    effectiveTenantId,
    isSuperAdmin,
    page,
    paymentsSyncVersion,
    reloadKey,
    statusFilter,
  ]);

  const currentSettingsKey = effectiveTenantId
    ? `${effectiveTenantId}:${reloadKey}`
    : null;

  useEffect(() => {
    const controller = new AbortController();

    paymentsService
      .listEcuadorBanks(controller.signal)
      .then((response) => {
        if (
          !controller.signal.aborted &&
          Array.isArray(response?.items) &&
          response.items.length > 0
        ) {
          setEcuadorBanks(response.items);
        }
      })
      .catch(() => {
        // Fallback catalog already loaded
      });

    return () => controller.abort();
  }, []);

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
          const parsed = extractAccountsFromSettings(
            settings,
            FALLBACK_ECUADOR_BANKS,
          );
          setWhatsappNumber(settings.whatsappNumber);
          setGeneralInstructions(parsed.instructions);
          setBankAccounts(parsed.accounts);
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

  const addBankAccount = useCallback(
    (preset: BankAccountType = "AHORROS") => {
      setBankAccounts((prev) => {
        if (prev.length >= MAX_BANK_ACCOUNTS) {
          showGlobalValidationAlert([
            `Puedes configurar hasta ${MAX_BANK_ACCOUNTS} cuentas bancarias por empresa.`,
          ]);
          return prev;
        }
        const hasPrimary = prev.some((account) => account.isPrimary);
        return [
          ...prev,
          createEmptyAccountDraft(preset, !hasPrimary, ecuadorBanks),
        ];
      });
    },
    [ecuadorBanks],
  );

  const selectBankCode = useCallback(
    (localKey: string, code: EcuadorBankCode) => {
      const bankInfo = findEcuadorBank(ecuadorBanks, code);
      const presetNames = new Set(ecuadorBanks.map((bank) => bank.name));

      setBankAccounts((prev) =>
        prev.map((account) => {
          if (account.localKey !== localKey) {
            return account;
          }

          let nextName = account.bankName;
          if (code === "OTRO") {
            if (presetNames.has(account.bankName.trim())) {
              nextName = "";
            }
          } else {
            nextName = bankInfo.name;
          }

          let nextType = account.accountType;
          if (code === "DEUNA") {
            nextType = "DEUNA_QR";
          } else if (account.accountType === "DEUNA_QR") {
            nextType = "AHORROS";
          }

          return {
            ...account,
            bankCode: bankInfo.code,
            bankName: nextName,
            bankIconUrl: bankInfo.iconUrl,
            brandColor: bankInfo.brandColor,
            accountType: nextType,
          };
        }),
      );
    },
    [ecuadorBanks],
  );

  const removeBankAccount = useCallback((localKey: string) => {
    setBankAccounts((prev) => {
      const next = prev.filter((account) => account.localKey !== localKey);
      if (next.length > 0 && !next.some((account) => account.isPrimary)) {
        const firstActive = next.find((account) => account.isActive);
        if (firstActive) {
          firstActive.isPrimary = true;
        }
      }
      return next;
    });
  }, []);

  const updateBankAccountField = useCallback(
    <K extends keyof BankAccountDraft>(
      localKey: string,
      field: K,
      value: BankAccountDraft[K],
    ) => {
      setBankAccounts((prev) =>
        prev.map((account) => {
          if (account.localKey !== localKey) {
            return account;
          }
          const updated = { ...account, [field]: value };
          if (field === "isActive" && value === false) {
            updated.isPrimary = false;
          }
          return updated;
        }),
      );
    },
    [],
  );

  const setPrimaryBankAccount = useCallback((localKey: string) => {
    setBankAccounts((prev) =>
      prev.map((account) => ({
        ...account,
        isPrimary: account.localKey === localKey,
        isActive: account.localKey === localKey ? true : account.isActive,
      })),
    );
  }, []);

  const handleUploadQrImage = useCallback(
    async (localKey: string, file: File | null) => {
      if (!file || !canEditSettings || !effectiveTenantId) {
        return;
      }

      const validationError = validateImageFile(file);
      if (validationError) {
        showGlobalValidationAlert([validationError], "Imagen QR inválida");
        return;
      }

      setUploadingQrKey(localKey);
      try {
        const uploaded = await productImagesService.upload(file, {
          tenantId: isSuperAdmin ? effectiveTenantId : undefined,
        });
        updateBankAccountField(localKey, "qrImageUrl", uploaded.url);
        showGlobalSuccess(
          "Imagen QR subida y vinculada a la cuenta.",
          "QR cargado",
        );
      } catch (caught) {
        reportUnexpectedError(caught);
      } finally {
        setUploadingQrKey(null);
      }
    },
    [canEditSettings, effectiveTenantId, isSuperAdmin, updateBankAccountField],
  );

  const handleSavePaymentSettings = useCallback(
    async (event: React.FormEvent) => {
      event.preventDefault();
      if (!canEditSettings || !effectiveTenantId) {
        return;
      }

      const trimmedPhone = whatsappNumber.trim();
      const errors: string[] = [];

      if (trimmedPhone.length < 6) {
        errors.push("El número de WhatsApp debe tener al menos 6 caracteres.");
      }

      const preparedAccounts: TenantBankAccountInput[] = [];
      bankAccounts.forEach((account, index) => {
        const label = `Cuenta #${index + 1}`;
        const bankName = account.bankName.trim();
        const accountNumber = account.accountNumber.trim();
        const accountHolder = account.accountHolder.trim();
        const taxId = account.taxId.trim();
        const email = account.email.trim();
        const qrImageUrl = account.qrImageUrl.trim();
        const instructions = account.instructions.trim();

        if (bankName.length < 2) {
          errors.push(
            `${label}: indica el nombre del banco o método (mínimo 2 caracteres).`,
          );
        }
        if (accountNumber.length < 4) {
          errors.push(
            `${label}: indica el número de cuenta o identificador Deuna (mínimo 4 caracteres).`,
          );
        }
        if (accountHolder.length < 2) {
          errors.push(
            `${label}: indica el titular de la cuenta (mínimo 2 caracteres).`,
          );
        }
        if (taxId && taxId.length < 5) {
          errors.push(
            `${label}: la cédula/RUC debe tener al menos 5 caracteres.`,
          );
        }
        if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
          errors.push(`${label}: el correo de notificaciones no es válido.`);
        }
        if (qrImageUrl && !isValidHttpUrl(qrImageUrl)) {
          errors.push(
            `${label}: la URL de imagen QR debe ser un enlace http/https válido.`,
          );
        }

        preparedAccounts.push({
          ...(account.id ? { id: account.id } : {}),
          bankCode: account.bankCode,
          bankName,
          accountType: account.accountType,
          accountNumber,
          accountHolder,
          taxId: taxId || null,
          email: email || null,
          qrImageUrl: qrImageUrl || null,
          instructions: instructions || null,
          isPrimary: account.isPrimary,
          isActive: account.isActive,
        });
      });

      if (errors.length > 0) {
        showGlobalValidationAlert(errors, "Revisa la configuración de cobro");
        return;
      }

      setSavingSettings(true);
      try {
        const updated = await tenantsService.updatePaymentSettings({
          tenantId: isSuperAdmin ? effectiveTenantId : undefined,
          whatsappNumber: trimmedPhone,
          instructions: generalInstructions.trim() || null,
          bankAccounts: preparedAccounts,
        });

        const parsed = extractAccountsFromSettings(updated, ecuadorBanks);
        setWhatsappNumber(updated.whatsappNumber);
        setGeneralInstructions(parsed.instructions);
        setBankAccounts(parsed.accounts);
        showGlobalSuccess(
          "Configuración de cobros (WhatsApp, cuentas bancarias y QR Deuna) actualizada.",
          "Ajustes guardados",
        );
      } catch (caught) {
        reportUnexpectedError(caught);
      } finally {
        setSavingSettings(false);
      }
    },
    [
      bankAccounts,
      canEditSettings,
      ecuadorBanks,
      effectiveTenantId,
      generalInstructions,
      isSuperAdmin,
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
  };
}
