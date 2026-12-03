"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useAuth } from "@/hooks/auth/use-auth";
import {
  reportUnexpectedError,
  showGlobalSuccess,
  showGlobalValidationAlert,
} from "@/lib/ui/alerts";
import { bannersService } from "@/services/banners.service";
import { productImagesService } from "@/services/product-images.service";
import { tenantsService } from "@/services/tenants.service";
import type { Banner, Tenant } from "@/types/api";

const PAGE_LIMIT = 12;

function toDateTimeLocal(iso: string | null): string {
  if (!iso) {
    return "";
  }
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) {
    return "";
  }
  const offset = date.getTimezoneOffset();
  const local = new Date(date.getTime() - offset * 60_000);
  return local.toISOString().slice(0, 16);
}

function toIsoOrNull(localValue: string): string | null {
  const trimmed = localValue.trim();
  if (!trimmed) {
    return null;
  }
  const parsed = new Date(trimmed);
  if (Number.isNaN(parsed.getTime())) {
    return null;
  }
  return parsed.toISOString();
}

export function useBannersWorkspace() {
  const { user, hasPermission } = useAuth();
  const isSuperAdmin = user?.role === "SUPER_ADMIN";
  const canWriteCatalog = hasPermission("catalog:write");

  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [selectedTenantId, setSelectedTenantId] = useState(
    user?.tenantId ?? "",
  );
  const [activeOnly, setActiveOnly] = useState(false);
  const [items, setItems] = useState<Banner[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  // Create / Edit modal-panel state
  const [formOpen, setFormOpen] = useState(false);
  const [editingBannerId, setEditingBannerId] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [linkUrl, setLinkUrl] = useState("");
  const [startsAt, setStartsAt] = useState("");
  const [endsAt, setEndsAt] = useState("");
  const [position, setPosition] = useState("0");
  const [isActive, setIsActive] = useState(true);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [saving, setSaving] = useState(false);
  const [busyBannerId, setBusyBannerId] = useState<string | null>(null);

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
    const controller = new AbortController();

    bannersService
      .list(
        {
          page,
          limit: PAGE_LIMIT,
          activeOnly: activeOnly || undefined,
          tenantId:
            isSuperAdmin && selectedTenantId ? selectedTenantId : undefined,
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
        setError("No se pudieron cargar los banners promocionales.");
        setLoading(false);
      });

    return () => controller.abort();
  }, [activeOnly, isSuperAdmin, page, reloadKey, selectedTenantId]);

  const stats = useMemo(() => {
    const currentlyActiveCount = items.filter(
      (item) => item.currentlyActive,
    ).length;
    const scheduledCount = items.filter(
      (item) => item.isActive && !item.currentlyActive,
    ).length;
    const inactiveCount = items.filter((item) => !item.isActive).length;

    return {
      total,
      currentlyActiveCount,
      scheduledCount,
      inactiveCount,
    };
  }, [items, total]);

  const totalPages = Math.max(1, Math.ceil(total / PAGE_LIMIT));

  const resetForm = useCallback(() => {
    setEditingBannerId(null);
    setTitle("");
    setImageUrl("");
    setLinkUrl("");
    setStartsAt("");
    setEndsAt("");
    setPosition("0");
    setIsActive(true);
  }, []);

  const openCreateForm = useCallback(() => {
    resetForm();
    setFormOpen(true);
  }, [resetForm]);

  const openEditForm = useCallback((banner: Banner) => {
    setEditingBannerId(banner.id);
    setTitle(banner.title);
    setImageUrl(banner.imageUrl);
    setLinkUrl(banner.linkUrl ?? "");
    setStartsAt(toDateTimeLocal(banner.startsAt));
    setEndsAt(toDateTimeLocal(banner.endsAt));
    setPosition(String(banner.position));
    setIsActive(banner.isActive);
    setFormOpen(true);
  }, []);

  const closeForm = useCallback(() => {
    setFormOpen(false);
    resetForm();
  }, [resetForm]);

  const refresh = useCallback(() => {
    setLoading(true);
    setError(null);
    setReloadKey((current) => current + 1);
  }, []);

  const handleUploadBannerImage = useCallback(
    async (file: File) => {
      const targetTenantId = isSuperAdmin
        ? selectedTenantId || undefined
        : undefined;

      if (isSuperAdmin && !targetTenantId) {
        showGlobalValidationAlert([
          "Selecciona una empresa antes de subir la imagen del banner.",
        ]);
        return;
      }

      setUploadingImage(true);
      try {
        const uploaded = await productImagesService.upload(file, {
          tenantId: targetTenantId,
        });
        setImageUrl(uploaded.url);
        showGlobalSuccess(
          "Imagen subida correctamente y enlazada al banner.",
          "Imagen lista",
        );
      } catch (caught) {
        reportUnexpectedError(caught);
      } finally {
        setUploadingImage(false);
      }
    },
    [isSuperAdmin, selectedTenantId],
  );

  const handleSubmitForm = useCallback(
    async (event: React.FormEvent) => {
      event.preventDefault();
      if (!canWriteCatalog) {
        return;
      }

      const targetTenantId = isSuperAdmin
        ? selectedTenantId || undefined
        : undefined;

      const validationErrors: string[] = [];
      if (isSuperAdmin && !targetTenantId) {
        validationErrors.push("Selecciona una empresa para el banner.");
      }
      if (!title.trim()) {
        validationErrors.push("El título del banner es obligatorio.");
      }
      if (!imageUrl.trim()) {
        validationErrors.push("Ingresa la URL de la imagen o sube un archivo.");
      }
      const parsedPosition = Number(position);
      if (!Number.isInteger(parsedPosition) || parsedPosition < 0) {
        validationErrors.push(
          "La posición debe ser un número entero mayor o igual a 0.",
        );
      }

      const startsAtIso = toIsoOrNull(startsAt);
      const endsAtIso = toIsoOrNull(endsAt);
      if (
        startsAtIso &&
        endsAtIso &&
        new Date(startsAtIso).getTime() > new Date(endsAtIso).getTime()
      ) {
        validationErrors.push(
          "La fecha de fin debe ser posterior a la fecha de inicio.",
        );
      }

      if (validationErrors.length > 0) {
        showGlobalValidationAlert(validationErrors);
        return;
      }

      setSaving(true);
      try {
        if (editingBannerId) {
          await bannersService.update(editingBannerId, {
            tenantId: targetTenantId,
            title: title.trim(),
            imageUrl: imageUrl.trim(),
            linkUrl: linkUrl.trim() || null,
            startsAt: startsAtIso,
            endsAt: endsAtIso,
            position: parsedPosition,
            isActive,
          });
          showGlobalSuccess(
            `Banner "${title.trim()}" actualizado.`,
            "Banner actualizado",
          );
        } else {
          await bannersService.create({
            tenantId: targetTenantId,
            title: title.trim(),
            imageUrl: imageUrl.trim(),
            linkUrl: linkUrl.trim() || null,
            startsAt: startsAtIso,
            endsAt: endsAtIso,
            position: parsedPosition,
            isActive,
          });
          showGlobalSuccess(
            `Banner "${title.trim()}" creado correctamente.`,
            "Banner creado",
          );
        }

        closeForm();
        refresh();
      } catch (caught) {
        reportUnexpectedError(caught);
      } finally {
        setSaving(false);
      }
    },
    [
      canWriteCatalog,
      closeForm,
      editingBannerId,
      endsAt,
      imageUrl,
      isActive,
      isSuperAdmin,
      linkUrl,
      position,
      refresh,
      selectedTenantId,
      startsAt,
      title,
    ],
  );

  const handleToggleBannerActive = useCallback(
    async (banner: Banner) => {
      if (!canWriteCatalog) {
        return;
      }

      setBusyBannerId(banner.id);
      try {
        const updated = await bannersService.update(banner.id, {
          tenantId: isSuperAdmin ? banner.tenantId : undefined,
          isActive: !banner.isActive,
        });
        setItems((prev) =>
          prev.map((item) => (item.id === updated.id ? updated : item)),
        );
        showGlobalSuccess(
          updated.isActive
            ? `Banner "${updated.title}" activado.`
            : `Banner "${updated.title}" pausado.`,
          "Estado actualizado",
        );
      } catch (caught) {
        reportUnexpectedError(caught);
      } finally {
        setBusyBannerId(null);
      }
    },
    [canWriteCatalog, isSuperAdmin],
  );

  const handleDeleteBanner = useCallback(
    async (banner: Banner) => {
      if (!canWriteCatalog) {
        return;
      }

      setBusyBannerId(banner.id);
      try {
        await bannersService.remove(
          banner.id,
          isSuperAdmin ? banner.tenantId : undefined,
        );
        setItems((prev) => prev.filter((item) => item.id !== banner.id));
        setTotal((current) => Math.max(0, current - 1));
        showGlobalSuccess(
          `Banner "${banner.title}" eliminado.`,
          "Banner eliminado",
        );
      } catch (caught) {
        reportUnexpectedError(caught);
      } finally {
        setBusyBannerId(null);
      }
    },
    [canWriteCatalog, isSuperAdmin],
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
    canWriteCatalog,
    tenants,
    selectedTenantId,
    setSelectedTenantId,
    activeOnly,
    setActiveOnly,
    items,
    loading,
    error,
    page,
    totalPages,
    stats,
    formOpen,
    editingBannerId,
    openCreateForm,
    openEditForm,
    closeForm,
    title,
    setTitle,
    imageUrl,
    setImageUrl,
    linkUrl,
    setLinkUrl,
    startsAt,
    setStartsAt,
    endsAt,
    setEndsAt,
    position,
    setPosition,
    isActive,
    setIsActive,
    uploadingImage,
    handleUploadBannerImage,
    saving,
    handleSubmitForm,
    busyBannerId,
    handleToggleBannerActive,
    handleDeleteBanner,
    refresh,
    goToPreviousPage,
    goToNextPage,
  };
}
