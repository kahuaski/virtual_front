"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import type { BaseSyntheticEvent } from "react";
import { useForm, useWatch, type FieldErrors } from "react-hook-form";
import { useAuth } from "@/hooks/auth/use-auth";
import {
  createProductDefaultValues,
  createProductSchema,
  MAX_PRODUCT_IMAGES,
  productImageItemSchema,
  toCreateProductInput,
  validateImageFile,
  type CreateProductFormValues,
} from "@/lib/schemas/create-product-schema";
import {
  reportUnexpectedError,
  showGlobalSuccess,
  showGlobalValidationAlert,
} from "@/lib/ui/alerts";
import { productImagesService } from "@/services/product-images.service";
import { productsService } from "@/services/products.service";
import { tenantsService } from "@/services/tenants.service";
import type { Tenant } from "@/types/api";

export interface ProductImageDraft {
  id: string;
  file: File | null;
  fileName: string | null;
  previewUrl: string;
  uploadedUrl: string | null;
  altText: string;
}

export interface UploadProgress {
  current: number;
  total: number;
}

let draftSequence = 0;

function createObjectUrlSafe(file: File): string {
  if (typeof URL !== "undefined" && typeof URL.createObjectURL === "function") {
    return URL.createObjectURL(file);
  }

  return "";
}

function revokeObjectUrlSafe(url: string): void {
  if (
    url &&
    typeof URL !== "undefined" &&
    typeof URL.revokeObjectURL === "function"
  ) {
    URL.revokeObjectURL(url);
  }
}

function collectValidationMessages(
  errors: FieldErrors<CreateProductFormValues>,
): string[] {
  const messages: string[] = [];

  const scalarErrors = [
    errors.tenantId?.message,
    errors.name?.message,
    errors.description?.message,
    errors.kind?.message,
    errors.unitPriceAmount?.message,
    errors.currency?.message,
    errors.stock?.message,
  ];

  for (const message of scalarErrors) {
    if (message) {
      messages.push(message);
    }
  }

  return messages;
}

export function useCreateProductForm() {
  const router = useRouter();
  const { user } = useAuth();
  const isSuperAdmin = user?.role === "SUPER_ADMIN";

  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [tenantsLoaded, setTenantsLoaded] = useState(false);
  const [imageDrafts, setImageDrafts] = useState<ProductImageDraft[]>([]);
  const [uploadProgress, setUploadProgress] = useState<UploadProgress | null>(
    null,
  );
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [manualImageUrl, setManualImageUrl] = useState("");
  const objectUrlsRef = useRef<Set<string>>(new Set());
  const loadingTenants = isSuperAdmin && !tenantsLoaded;

  const {
    control,
    register,
    handleSubmit,
    setError,
    clearErrors,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<CreateProductFormValues>({
    resolver: zodResolver(createProductSchema),
    defaultValues: createProductDefaultValues,
  });

  const selectedTenantId = useWatch({
    control,
    name: "tenantId",
  });

  const includeInventory = useWatch({
    control,
    name: "includeInventory",
  });

  const productKind = useWatch({
    control,
    name: "kind",
  });

  const handleTenantChange = useCallback(
    (nextTenantId: string) => {
      setValue("tenantId", nextTenantId, {
        shouldValidate: true,
        shouldDirty: true,
      });

      if (nextTenantId.trim()) {
        clearErrors("tenantId");
      }
    },
    [clearErrors, setValue],
  );

  useEffect(() => {
    const urls = objectUrlsRef.current;

    return () => {
      for (const url of urls) {
        revokeObjectUrlSafe(url);
      }
      urls.clear();
    };
  }, []);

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
      })
      .finally(() => {
        if (active) {
          setTenantsLoaded(true);
        }
      });

    return () => {
      active = false;
    };
  }, [isSuperAdmin]);

  const handleFilesSelected = useCallback(
    (fileList: FileList | File[]) => {
      const files = Array.from(fileList);
      if (files.length === 0) {
        return;
      }

      setUploadError(null);

      const remainingSlots = MAX_PRODUCT_IMAGES - imageDrafts.length;
      if (remainingSlots <= 0) {
        const message = `Ya alcanzaste el límite de ${MAX_PRODUCT_IMAGES} imágenes por producto.`;
        setUploadError(message);
        showGlobalValidationAlert([message], "Límite de imágenes");
        return;
      }

      const filesToProcess = files.slice(0, remainingSlots);
      const validationMessages: string[] = [];
      const nextDrafts: ProductImageDraft[] = [];

      if (files.length > remainingSlots) {
        validationMessages.push(
          `Solo se agregaron las primeras ${remainingSlots} imagen(es) para respetar el límite de ${MAX_PRODUCT_IMAGES}.`,
        );
      }

      for (const file of filesToProcess) {
        const errorMessage = validateImageFile(file);
        if (errorMessage) {
          validationMessages.push(errorMessage);
        } else {
          const previewUrl = createObjectUrlSafe(file);
          if (previewUrl) {
            objectUrlsRef.current.add(previewUrl);
          }

          nextDrafts.push({
            id: `img-${++draftSequence}`,
            file,
            fileName: file.name,
            previewUrl,
            uploadedUrl: null,
            altText: file.name.replace(/\.[^.]+$/, "").slice(0, 200),
          });
        }
      }

      if (validationMessages.length > 0) {
        setUploadError(validationMessages.join(" "));
        showGlobalValidationAlert(validationMessages, "Revisa las imágenes");
      }

      if (nextDrafts.length > 0) {
        setImageDrafts((prev) => [...prev, ...nextDrafts]);
      }
    },
    [imageDrafts.length],
  );

  const handleAddManualUrl = useCallback(() => {
    setUploadError(null);

    if (imageDrafts.length >= MAX_PRODUCT_IMAGES) {
      const message = `Ya alcanzaste el límite de ${MAX_PRODUCT_IMAGES} imágenes.`;
      setUploadError(message);
      showGlobalValidationAlert([message], "Límite de imágenes");
      return;
    }

    const parsed = productImageItemSchema.safeParse({
      url: manualImageUrl,
      altText: "",
    });

    if (!parsed.success) {
      const message =
        parsed.error.issues[0]?.message ?? "Introduce una URL de imagen válida";
      setUploadError(message);
      showGlobalValidationAlert([message], "URL de imagen inválida");
      return;
    }

    setImageDrafts((prev) => [
      ...prev,
      {
        id: `img-${++draftSequence}`,
        file: null,
        fileName: null,
        previewUrl: parsed.data.url,
        uploadedUrl: parsed.data.url,
        altText: "",
      },
    ]);
    setManualImageUrl("");
  }, [imageDrafts.length, manualImageUrl]);

  const removeImage = useCallback((index: number) => {
    setImageDrafts((prev) => {
      const target = prev[index];
      if (target && objectUrlsRef.current.has(target.previewUrl)) {
        revokeObjectUrlSafe(target.previewUrl);
        objectUrlsRef.current.delete(target.previewUrl);
      }
      return prev.filter((_, idx) => idx !== index);
    });
  }, []);

  const setPrimaryImage = useCallback((index: number) => {
    if (index <= 0) {
      return;
    }

    setImageDrafts((prev) => {
      const target = prev[index];
      if (!target) {
        return prev;
      }

      return [target, ...prev.slice(0, index), ...prev.slice(index + 1)];
    });
  }, []);

  const updateImageAltText = useCallback((index: number, altText: string) => {
    setImageDrafts((prev) =>
      prev.map((item, idx) =>
        idx === index ? { ...item, altText: altText.slice(0, 200) } : item,
      ),
    );
  }, []);

  const onValidSubmit = useCallback(
    async (values: CreateProductFormValues) => {
      setUploadError(null);

      if (isSuperAdmin && !values.tenantId?.trim()) {
        const message = "Selecciona el tenant destino para crear el producto.";
        setError("tenantId", { message });
        showGlobalValidationAlert([message]);
        return;
      }

      const targetTenantId =
        isSuperAdmin && values.tenantId?.trim()
          ? values.tenantId.trim()
          : undefined;

      const pendingCount = imageDrafts.filter(
        (draft) => !draft.uploadedUrl && draft.file !== null,
      ).length;

      const resolvedDrafts = [...imageDrafts];
      let uploadedSoFar = 0;

      if (pendingCount > 0) {
        try {
          for (let i = 0; i < resolvedDrafts.length; i += 1) {
            const draft = resolvedDrafts[i];
            if (draft.uploadedUrl || !draft.file) {
              continue;
            }

            uploadedSoFar += 1;
            setUploadProgress({ current: uploadedSoFar, total: pendingCount });

            const uploaded = await productImagesService.upload(draft.file, {
              tenantId: targetTenantId,
            });

            if (objectUrlsRef.current.has(draft.previewUrl)) {
              revokeObjectUrlSafe(draft.previewUrl);
              objectUrlsRef.current.delete(draft.previewUrl);
            }

            const updatedDraft: ProductImageDraft = {
              ...draft,
              file: null,
              previewUrl: uploaded.url,
              uploadedUrl: uploaded.url,
            };

            resolvedDrafts[i] = updatedDraft;
            setImageDrafts([...resolvedDrafts]);
          }
        } catch (caught) {
          reportUnexpectedError(caught);
          setUploadError(
            "Falló la subida de imágenes antes de crear el producto. Las imágenes ya subidas se conservaron; corrige o reintenta.",
          );
          return;
        } finally {
          setUploadProgress(null);
        }
      }

      const finalImages = resolvedDrafts
        .filter((draft): draft is ProductImageDraft & { uploadedUrl: string } =>
          Boolean(draft.uploadedUrl),
        )
        .map((draft) => ({
          url: draft.uploadedUrl,
          altText: draft.altText,
        }));

      const payload = toCreateProductInput(
        { ...values, images: finalImages },
        { isSuperAdmin },
      );

      try {
        const created = await productsService.create(payload);
        showGlobalSuccess(
          `El producto "${created.name}" fue creado correctamente.`,
          "Producto creado",
        );
        router.push("/catalog");
      } catch (caught) {
        reportUnexpectedError(caught);
      }
    },
    [imageDrafts, isSuperAdmin, router, setError],
  );

  const onInvalidSubmit = useCallback(
    (validationErrors: FieldErrors<CreateProductFormValues>) => {
      showGlobalValidationAlert(collectValidationMessages(validationErrors));
    },
    [],
  );

  const onSubmit = useCallback(
    (event?: BaseSyntheticEvent) =>
      handleSubmit(onValidSubmit, onInvalidSubmit)(event),
    [handleSubmit, onInvalidSubmit, onValidSubmit],
  );

  const pendingImagesCount = imageDrafts.filter(
    (draft) => !draft.uploadedUrl && draft.file !== null,
  ).length;

  return {
    register,
    errors,
    isSubmitting,
    includeInventory,
    productKind,
    isSuperAdmin,
    selectedTenantId: selectedTenantId ?? "",
    tenants,
    loadingTenants,
    imageDrafts,
    pendingImagesCount,
    uploadProgress,
    uploadingImages: uploadProgress !== null,
    uploadError,
    manualImageUrl,
    maxImages: MAX_PRODUCT_IMAGES,
    handleTenantChange,
    setManualImageUrl,
    handleFilesSelected,
    handleAddManualUrl,
    removeImage,
    setPrimaryImage,
    updateImageAltText,
    onSubmit,
  };
}
