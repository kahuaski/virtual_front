"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useAuth } from "@/hooks/auth/use-auth";
import { normalizeWhatsAppDigits } from "@/hooks/orders/use-orders-workspace";
import {
  reportUnexpectedError,
  showGlobalSuccess,
  showGlobalValidationAlert,
} from "@/lib/ui/alerts";
import { saleNotesService } from "@/services/sale-notes.service";
import { tenantsService } from "@/services/tenants.service";
import { useTenantContextStore } from "@/store/tenant-context-store";
import type { SaleNote, Tenant } from "@/types/api";

const PAGE_LIMIT = 15;

export function buildSaleNoteShareWhatsAppUrl(note: SaleNote): string {
  const digits = normalizeWhatsAppDigits(note.customer.phone);
  const greetingName = note.customer.name?.trim() || "cliente";
  const message = [
    `Hola ${greetingName}, aquí tienes tu Nota de Venta ${note.number}.`,
    `Descárgala en PDF: ${note.pdfUrl}`,
  ].join("\n");
  const encoded = encodeURIComponent(message);
  return digits
    ? `https://wa.me/${digits}?text=${encoded}`
    : `https://wa.me/?text=${encoded}`;
}

function toIsoBoundary(dateStr: string, boundary: "start" | "end"): string | undefined {
  const trimmed = dateStr.trim();
  if (!trimmed) {
    return undefined;
  }
  const iso =
    boundary === "start"
      ? `${trimmed}T00:00:00.000Z`
      : `${trimmed}T23:59:59.999Z`;
  const parsed = new Date(iso);
  return Number.isNaN(parsed.getTime()) ? undefined : parsed.toISOString();
}

export function useSaleNotesWorkspace() {
  const { user, hasPermission } = useAuth();
  const isSuperAdmin = user?.role === "SUPER_ADMIN";
  const canResendEmail = hasPermission("sales:write");

  const [tenants, setTenants] = useState<Tenant[]>([]);
  const selectedTenantId = useTenantContextStore(
    (state) => state.selectedTenantId,
  );
  const setGlobalTenantId = useTenantContextStore(
    (state) => state.setSelectedTenantId,
  );
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [reloadKey, setReloadKey] = useState(0);

  const [state, setState] = useState<{
    items: SaleNote[];
    total: number;
    loading: boolean;
    error: string | null;
  }>({
    items: [],
    total: 0,
    loading: true,
    error: null,
  });

  const [copiedNoteId, setCopiedNoteId] = useState<string | null>(null);
  const [resendingNoteId, setResendingNoteId] = useState<string | null>(null);

  useEffect(() => {
    if (!isSuperAdmin) {
      return;
    }

    let active = true;
    tenantsService
      .list({ isActive: true, limit: 100 })
      .then((response) => {
        if (active) {
          setTenants(response.items);
        }
      })
      .catch((caught: unknown) => {
        reportUnexpectedError(caught);
      });

    return () => {
      active = false;
    };
  }, [isSuperAdmin]);

  const effectiveTenantId =
    isSuperAdmin && selectedTenantId ? selectedTenantId : undefined;

  useEffect(() => {
    const controller = new AbortController();

    saleNotesService
      .list(
        {
          page,
          limit: PAGE_LIMIT,
          tenantId: effectiveTenantId,
          from: toIsoBoundary(fromDate, "start"),
          to: toIsoBoundary(toDate, "end"),
        },
        controller.signal,
      )
      .then((response) => {
        setState({
          items: response.items,
          total: response.total,
          loading: false,
          error: null,
        });
      })
      .catch((caught: unknown) => {
        if (caught instanceof Error && caught.name === "AbortError") {
          return;
        }
        reportUnexpectedError(caught);
        setState((prev) => ({
          ...prev,
          loading: false,
          error: "No se pudo cargar el historial de notas de venta.",
        }));
      });

    return () => controller.abort();
  }, [effectiveTenantId, fromDate, page, reloadKey, toDate]);

  const filteredItems = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) {
      return state.items;
    }

    return state.items.filter((note) => {
      const haystack = [
        note.number,
        note.orderId,
        note.customer.name ?? "",
        note.customer.taxId ?? "",
        note.customer.email ?? "",
        note.customer.phone ?? "",
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(query);
    });
  }, [search, state.items]);

  const stats = useMemo(() => {
    let withEmail = 0;
    let withPhone = 0;
    for (const note of state.items) {
      if (note.customer.email) {
        withEmail += 1;
      }
      if (note.customer.phone) {
        withPhone += 1;
      }
    }
    return {
      total: state.total,
      withEmail,
      withPhone,
    };
  }, [state.items, state.total]);

  const refresh = useCallback(() => {
    setState((prev) => ({ ...prev, loading: true, error: null }));
    setReloadKey((prev) => prev + 1);
  }, []);

  const handleCopyLink = useCallback(async (note: SaleNote) => {
    try {
      if (typeof navigator !== "undefined" && navigator.clipboard) {
        await navigator.clipboard.writeText(note.pdfUrl);
        setCopiedNoteId(note.id);
        setTimeout(() => {
          setCopiedNoteId((current) => (current === note.id ? null : current));
        }, 2200);
        showGlobalSuccess(
          `Enlace PDF de la nota ${note.number} copiado al portapapeles.`,
          "Enlace copiado",
        );
      }
    } catch (caught) {
      reportUnexpectedError(caught);
    }
  }, []);

  const handleResendEmail = useCallback(
    async (note: SaleNote) => {
      if (!note.customer.email?.trim()) {
        showGlobalValidationAlert(
          [
            `La nota ${note.number} no tiene correo registrado. Ábrela desde Órdenes para indicar un destinatario alterno.`,
          ],
          "Sin correo del cliente",
        );
        return;
      }

      setResendingNoteId(note.id);
      try {
        const result = await saleNotesService.resendEmail(note.id, {
          tenantId: effectiveTenantId,
        });
        showGlobalSuccess(
          `Nota ${result.saleNoteNumber} reenviada por correo a ${result.to}.`,
          "Correo reenviado",
        );
      } catch (caught) {
        reportUnexpectedError(caught);
      } finally {
        setResendingNoteId(null);
      }
    },
    [effectiveTenantId],
  );

  const totalPages = Math.max(1, Math.ceil(state.total / PAGE_LIMIT));

  return {
    isSuperAdmin,
    canResendEmail,
    tenants,
    selectedTenantId,
    setSelectedTenantId: (tenantId: string) => {
      setGlobalTenantId(tenantId);
      setPage(1);
    },
    fromDate,
    setFromDate: (next: string) => {
      setFromDate(next);
      setPage(1);
    },
    toDate,
    setToDate: (next: string) => {
      setToDate(next);
      setPage(1);
    },
    search,
    setSearch,
    items: state.items,
    filteredItems,
    loading: state.loading,
    error: state.error,
    page,
    totalPages,
    stats,
    copiedNoteId,
    resendingNoteId,
    handleCopyLink,
    handleResendEmail,
    refresh,
    goToPreviousPage: () => setPage((prev) => Math.max(1, prev - 1)),
    goToNextPage: () => setPage((prev) => Math.min(totalPages, prev + 1)),
  };
}
