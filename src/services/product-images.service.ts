import { http } from "@/lib/http/client";
import type { UploadedProductImage } from "@/types/api";

export interface UploadProductImageOptions {
  tenantId?: string;
  signal?: AbortSignal;
}

export const productImagesService = {
  upload(
    file: File,
    options?: UploadProductImageOptions,
  ): Promise<UploadedProductImage> {
    const formData = new FormData();
    formData.append("file", file);
    const tenantId = options?.tenantId?.trim() || undefined;

    return http.post<UploadedProductImage>("/product-images", {
      params: tenantId ? { tenantId } : undefined,
      headers: tenantId ? { "x-tenant-id": tenantId } : undefined,
      body: formData,
      signal: options?.signal,
    });
  },
};
