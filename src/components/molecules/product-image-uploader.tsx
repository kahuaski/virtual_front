import { useRef } from "react";
import { Badge } from "@/components/atoms/badge";
import { Button } from "@/components/atoms/button";
import {
  ImageIcon,
  PlusIcon,
  StarIcon,
  TrashIcon,
  UploadIcon,
} from "@/components/atoms/icons";
import { Input } from "@/components/atoms/input";
import { Label } from "@/components/atoms/label";
import { Spinner } from "@/components/atoms/spinner";
import type {
  ProductImageDraft,
  UploadProgress,
} from "@/hooks/catalog/use-create-product-form";

export interface ProductImageUploaderProps {
  drafts: ProductImageDraft[];
  uploading: boolean;
  uploadProgress: UploadProgress | null;
  uploadError: string | null;
  manualImageUrl: string;
  maxImages: number;
  disabled?: boolean;
  onManualImageUrlChange: (value: string) => void;
  onFilesSelected: (files: FileList | File[]) => void;
  onAddManualUrl: () => void;
  onRemoveImage: (index: number) => void;
  onSetPrimaryImage: (index: number) => void;
  onAltTextChange: (index: number, altText: string) => void;
}

export function ProductImageUploader({
  drafts,
  uploading,
  uploadProgress,
  uploadError,
  manualImageUrl,
  maxImages,
  disabled = false,
  onManualImageUrlChange,
  onFilesSelected,
  onAddManualUrl,
  onRemoveImage,
  onSetPrimaryImage,
  onAltTextChange,
}: ProductImageUploaderProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const canAddMore = drafts.length < maxImages && !disabled && !uploading;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <Label htmlFor="product-image-file">Imágenes del producto</Label>
          <p className="mt-1 text-xs text-muted">
            Selecciona archivos JPEG, PNG o WebP (máx. 5 MiB). Se subirán
            automáticamente a R2 antes de guardar el producto.
          </p>
        </div>
        <Badge variant="primary" className="px-2 py-0.5 text-[11px]">
          {drafts.length} / {maxImages}
        </Badge>
      </div>

      <div className="rounded-ui border border-dashed border-primary-line bg-primary-soft/30 p-4 text-center sm:p-5">
        <input
          ref={fileInputRef}
          id="product-image-file"
          type="file"
          accept="image/jpeg,image/png,image/webp"
          multiple
          disabled={!canAddMore}
          onChange={(event) => {
            if (event.target.files) {
              onFilesSelected(event.target.files);
              event.target.value = "";
            }
          }}
          className="sr-only"
        />

        <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-ui border border-primary-line bg-surface text-primary">
          {uploading ? (
            <Spinner size="sm" />
          ) : (
            <UploadIcon className="h-5 w-5" />
          )}
        </div>

        <p className="mt-2.5 text-sm font-semibold text-foreground">
          {uploadProgress
            ? `Subiendo imagen ${uploadProgress.current} de ${uploadProgress.total}…`
            : "Selecciona imágenes desde tu equipo"}
        </p>
        <p className="mt-1 text-xs text-muted">
          JPEG, PNG o WebP · Hasta 5 MiB por archivo · Sin subir hasta confirmar
        </p>

        <Button
          variant="primary"
          size="sm"
          className="mt-3"
          disabled={!canAddMore}
          onClick={() => fileInputRef.current?.click()}
        >
          <UploadIcon className="h-3.5 w-3.5" />
          Seleccionar imágenes
        </Button>
      </div>

      <div className="space-y-1.5">
        <label
          htmlFor="manual-image-url"
          className="block text-[11px] font-semibold tracking-wider text-muted uppercase"
        >
          O agregar por URL pública
        </label>
        <div className="flex flex-col gap-2 sm:flex-row">
          <Input
            id="manual-image-url"
            type="url"
            value={manualImageUrl}
            onChange={(event) => onManualImageUrlChange(event.target.value)}
            placeholder="https://cdn.llmatiba.com/productos/imagen.webp"
            disabled={!canAddMore}
            className="flex-1"
          />
          <Button
            variant="secondary"
            size="sm"
            onClick={onAddManualUrl}
            disabled={!canAddMore || manualImageUrl.trim().length === 0}
            className="w-full shrink-0 sm:w-auto"
          >
            <PlusIcon className="h-3.5 w-3.5" />
            Agregar URL
          </Button>
        </div>
      </div>

      {uploadError ? (
        <p role="alert" className="text-xs font-medium text-danger">
          {uploadError}
        </p>
      ) : null}

      {drafts.length > 0 ? (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {drafts.map((draft, index) => {
            const isPrimary = index === 0;
            const isUploaded = Boolean(draft.uploadedUrl);

            return (
              <div
                key={draft.id}
                className="flex flex-col gap-3 rounded-ui border border-line bg-surface p-3 shadow-low"
              >
                <div className="flex items-start gap-3">
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-ui border border-line bg-primary-soft/40 text-primary">
                    {draft.previewUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={draft.previewUrl}
                        alt={draft.altText || `Imagen ${index + 1}`}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <ImageIcon className="h-5 w-5" />
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-1.5">
                      <div className="flex flex-wrap items-center gap-1.5">
                        {isPrimary ? (
                          <Badge
                            variant="primary"
                            className="bg-primary-soft px-2 py-0.5 text-[11px]"
                          >
                            Principal
                          </Badge>
                        ) : (
                          <Button
                            variant="ghost"
                            size="sm"
                            disabled={disabled || uploading}
                            onClick={() => onSetPrimaryImage(index)}
                            className="px-2 py-0.5 text-[11px]"
                          >
                            <StarIcon className="h-3 w-3" />
                            Principal
                          </Button>
                        )}

                        {isUploaded ? (
                          <Badge
                            variant="success"
                            className="px-2 py-0.5 text-[11px]"
                          >
                            Subida
                          </Badge>
                        ) : (
                          <span className="inline-flex items-center rounded-ui border border-accent-line bg-accent-soft px-2 py-0.5 text-[11px] font-semibold text-accent-strong">
                            Pendiente
                          </span>
                        )}
                      </div>

                      <Button
                        variant="outline"
                        size="icon"
                        disabled={disabled || uploading}
                        onClick={() => onRemoveImage(index)}
                        aria-label={`Eliminar imagen ${index + 1}`}
                        className="h-7 w-7 text-danger hover:border-danger hover:text-danger"
                      >
                        <TrashIcon className="h-3.5 w-3.5" />
                      </Button>
                    </div>

                    <p
                      title={draft.uploadedUrl ?? draft.fileName ?? ""}
                      className="mt-1.5 truncate rounded-ui border border-line bg-surface px-2 py-1 font-mono text-[11px] text-muted"
                    >
                      {draft.uploadedUrl ??
                        draft.fileName ??
                        "Lista para subir"}
                    </p>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor={`image-alt-${index}`}
                    className="block text-[10px] font-semibold tracking-wider text-muted uppercase"
                  >
                    Texto alternativo (SEO / accesibilidad)
                  </label>
                  <Input
                    id={`image-alt-${index}`}
                    type="text"
                    value={draft.altText}
                    disabled={disabled || uploading}
                    onChange={(event) =>
                      onAltTextChange(index, event.target.value)
                    }
                    placeholder="Ej. Vista frontal del producto"
                    className="mt-1 py-1.5 text-xs"
                  />
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="flex items-center gap-2.5 rounded-ui border border-line bg-surface p-3 text-xs text-muted">
          <ImageIcon className="h-4 w-4 shrink-0 text-primary" />
          <span>
            Aún no hay imágenes seleccionadas. La primera imagen se guardará
            como principal al crear el producto.
          </span>
        </div>
      )}
    </div>
  );
}
