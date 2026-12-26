"use client";

import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import {
  reportUnexpectedError,
  showGlobalSuccess,
  showGlobalValidationAlert,
} from "@/lib/ui/alerts";
import { tenantsService } from "@/services/tenants.service";
import type { Tenant } from "@/types/api";

const PAGE_LIMIT = 15;
const SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export function slugifyTenantName(raw: string): string {
  return raw
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

export function useTenantsWorkspace() {
  const [statusFilter, setStatusFilter] = useState<"ALL" | "ACTIVE" | "INACTIVE">(
    "ALL",
  );
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [reloadKey, setReloadKey] = useState(0);

  const [state, setState] = useState<{
    items: Tenant[];
    total: number;
    loading: boolean;
    error: string | null;
  }>({
    items: [],
    total: 0,
    loading: true,
    error: null,
  });

  // Form modal / panel state (create or edit)
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingTenant, setEditingTenant] = useState<Tenant | null>(null);
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [slugTouched, setSlugTouched] = useState(false);
  const [whatsappNumber, setWhatsappNumber] = useState("");
  const [isActive, setIsActive] = useState(true);
  const [saving, setSaving] = useState(false);

  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    tenantsService
      .list(
        {
          page,
          limit: PAGE_LIMIT,
          isActive:
            statusFilter === "ALL"
              ? undefined
              : statusFilter === "ACTIVE"
                ? true
                : false,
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
          error: "No se pudo cargar el listado de empresas.",
        }));
      });

    return () => controller.abort();
  }, [page, reloadKey, statusFilter]);

  const filteredItems = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) {
      return state.items;
    }

    return state.items.filter((tenant) => {
      const haystack = [
        tenant.id,
        tenant.name,
        tenant.slug,
        tenant.whatsappNumber,
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(query);
    });
  }, [search, state.items]);

  const stats = useMemo(() => {
    let activeCount = 0;
    let inactiveCount = 0;
    for (const item of state.items) {
      if (item.isActive) {
        activeCount += 1;
      } else {
        inactiveCount += 1;
      }
    }
    return {
      total: state.total,
      activeCount,
      inactiveCount,
    };
  }, [state.items, state.total]);

  const refresh = useCallback(() => {
    setState((prev) => ({ ...prev, loading: true, error: null }));
    setReloadKey((prev) => prev + 1);
  }, []);

  const openCreate = useCallback(() => {
    setEditingTenant(null);
    setName("");
    setSlug("");
    setSlugTouched(false);
    setWhatsappNumber("");
    setIsActive(true);
    setEditorOpen(true);
  }, []);

  const openEdit = useCallback((tenant: Tenant) => {
    setEditingTenant(tenant);
    setName(tenant.name);
    setSlug(tenant.slug);
    setSlugTouched(true);
    setWhatsappNumber(tenant.whatsappNumber);
    setIsActive(tenant.isActive);
    setEditorOpen(true);
  }, []);

  const closeEditor = useCallback(() => {
    setEditorOpen(false);
    setEditingTenant(null);
  }, []);

  const handleNameChange = useCallback(
    (nextName: string) => {
      setName(nextName);
      if (!editingTenant && !slugTouched) {
        setSlug(slugifyTenantName(nextName));
      }
    },
    [editingTenant, slugTouched],
  );

  const handleSlugChange = useCallback((nextSlug: string) => {
    setSlugTouched(true);
    setSlug(nextSlug.toLowerCase());
  }, []);

  const handleSave = useCallback(
    async (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      const trimmedName = name.trim();
      const trimmedSlug = slug.trim().toLowerCase();
      const trimmedWhatsapp = whatsappNumber.trim();
      const validationErrors: string[] = [];

      if (!trimmedName) {
        validationErrors.push("Ingresa el nombre comercial de la empresa.");
      }
      if (!trimmedSlug || !SLUG_REGEX.test(trimmedSlug)) {
        validationErrors.push(
          "El slug debe usar solo minúsculas, números y guiones (ej. tienda-quito).",
        );
      }
      if (trimmedWhatsapp.length < 6 || trimmedWhatsapp.length > 30) {
        validationErrors.push(
          "Ingresa un número de WhatsApp válido (6 a 30 caracteres).",
        );
      }

      if (validationErrors.length > 0) {
        showGlobalValidationAlert(validationErrors);
        return;
      }

      setSaving(true);
      try {
        if (editingTenant) {
          const updated = await tenantsService.update(editingTenant.id, {
            name: trimmedName,
            slug: trimmedSlug,
            whatsappNumber: trimmedWhatsapp,
            isActive,
          });
          setState((prev) => ({
            ...prev,
            items: prev.items.map((item) =>
              item.id === updated.id ? updated : item,
            ),
          }));
          showGlobalSuccess(
            `Empresa ${updated.name} actualizada correctamente.`,
            "Empresa actualizada",
          );
        } else {
          const created = await tenantsService.create({
            name: trimmedName,
            slug: trimmedSlug,
            whatsappNumber: trimmedWhatsapp,
            bankDetails: {},
            isActive,
          });
          setState((prev) => ({
            ...prev,
            items: [created, ...prev.items],
            total: prev.total + 1,
          }));
          showGlobalSuccess(
            `Empresa ${created.name} creada correctamente.`,
            "Empresa registrada",
          );
        }

        closeEditor();
      } catch (caught) {
        reportUnexpectedError(caught);
      } finally {
        setSaving(false);
      }
    },
    [closeEditor, editingTenant, isActive, name, slug, whatsappNumber],
  );

  const handleToggleActive = useCallback(async (tenant: Tenant) => {
    setTogglingId(tenant.id);
    try {
      const updated = await tenantsService.update(tenant.id, {
        isActive: !tenant.isActive,
      });
      setState((prev) => ({
        ...prev,
        items: prev.items.map((item) =>
          item.id === updated.id ? updated : item,
        ),
      }));
      showGlobalSuccess(
        `Empresa ${updated.name} ${updated.isActive ? "activada" : "pausada"}.`,
        "Estado actualizado",
      );
    } catch (caught) {
      reportUnexpectedError(caught);
    } finally {
      setTogglingId(null);
    }
  }, []);

  const handleDeleteTenant = useCallback(async (tenant: Tenant) => {
    setDeletingId(tenant.id);
    try {
      await tenantsService.remove(tenant.id);
      setState((prev) => ({
        ...prev,
        items: prev.items.filter((item) => item.id !== tenant.id),
        total: Math.max(0, prev.total - 1),
      }));
      showGlobalSuccess(
        `Empresa ${tenant.name} eliminada correctamente.`,
        "Empresa eliminada",
      );
    } catch (caught) {
      reportUnexpectedError(caught);
    } finally {
      setDeletingId(null);
    }
  }, []);

  const handleCopyTenantId = useCallback(async (tenantId: string) => {
    try {
      if (typeof navigator !== "undefined" && navigator.clipboard) {
        await navigator.clipboard.writeText(tenantId);
        setCopiedId(tenantId);
        setTimeout(() => {
          setCopiedId((current) => (current === tenantId ? null : current));
        }, 2200);
        showGlobalSuccess(
          `ID de empresa ${tenantId} copiado al portapapeles.`,
          "ID copiado",
        );
      }
    } catch (caught) {
      reportUnexpectedError(caught);
    }
  }, []);

  const totalPages = Math.max(1, Math.ceil(state.total / PAGE_LIMIT));

  return {
    statusFilter,
    setStatusFilter: (next: "ALL" | "ACTIVE" | "INACTIVE") => {
      setStatusFilter(next);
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
    goToPreviousPage: () => setPage((prev) => Math.max(1, prev - 1)),
    goToNextPage: () => setPage((prev) => Math.min(totalPages, prev + 1)),
  };
}
