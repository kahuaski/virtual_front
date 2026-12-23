import { http } from "@/lib/http/client";
import type {
  CreateOfferInput,
  ListOffersParams,
  Paginated,
  ProductOffer,
  UpdateOfferInput,
} from "@/types/api";

function offersPath(productId: string): string {
  return `/products/${encodeURIComponent(productId)}/offers`;
}

function offerPath(productId: string, offerId: string): string {
  return `${offersPath(productId)}/${encodeURIComponent(offerId)}`;
}

function tenantHeader(tenantId?: string): Record<string, string> | undefined {
  return tenantId ? { "x-tenant-id": tenantId } : undefined;
}

export const offersService = {
  list(
    productId: string,
    params: ListOffersParams = {},
    signal?: AbortSignal,
  ): Promise<Paginated<ProductOffer>> {
    return http.get<Paginated<ProductOffer>>(offersPath(productId), {
      params,
      headers: tenantHeader(params.tenantId),
      signal,
    });
  },

  get(
    productId: string,
    offerId: string,
    tenantId?: string,
  ): Promise<ProductOffer> {
    return http.get<ProductOffer>(offerPath(productId, offerId), {
      params: tenantId ? { tenantId } : undefined,
      headers: tenantHeader(tenantId),
    });
  },

  create(productId: string, input: CreateOfferInput): Promise<ProductOffer> {
    return http.post<ProductOffer>(offersPath(productId), {
      headers: tenantHeader(input.tenantId),
      body: input,
    });
  },

  update(
    productId: string,
    offerId: string,
    input: UpdateOfferInput,
  ): Promise<ProductOffer> {
    return http.patch<ProductOffer>(offerPath(productId, offerId), {
      headers: tenantHeader(input.tenantId),
      body: input,
    });
  },

  remove(productId: string, offerId: string, tenantId?: string): Promise<void> {
    return http.delete<void>(offerPath(productId, offerId), {
      params: tenantId ? { tenantId } : undefined,
      headers: tenantHeader(tenantId),
    });
  },

  activate(
    productId: string,
    offerId: string,
    tenantId?: string,
  ): Promise<ProductOffer> {
    return http.post<ProductOffer>(
      `${offerPath(productId, offerId)}/activate`,
      {
        params: { tenantId },
        headers: tenantHeader(tenantId),
      },
    );
  },

  deactivate(
    productId: string,
    offerId: string,
    tenantId?: string,
  ): Promise<ProductOffer> {
    return http.post<ProductOffer>(
      `${offerPath(productId, offerId)}/deactivate`,
      {
        params: { tenantId },
        headers: tenantHeader(tenantId),
      },
    );
  },
};
