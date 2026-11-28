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

export const offersService = {
  list(
    productId: string,
    params: ListOffersParams = {},
  ): Promise<Paginated<ProductOffer>> {
    return http.get<Paginated<ProductOffer>>(offersPath(productId), { params });
  },

  get(productId: string, offerId: string): Promise<ProductOffer> {
    return http.get<ProductOffer>(offerPath(productId, offerId));
  },

  create(productId: string, input: CreateOfferInput): Promise<ProductOffer> {
    return http.post<ProductOffer>(offersPath(productId), { body: input });
  },

  update(
    productId: string,
    offerId: string,
    input: UpdateOfferInput,
  ): Promise<ProductOffer> {
    return http.patch<ProductOffer>(offerPath(productId, offerId), {
      body: input,
    });
  },

  remove(productId: string, offerId: string): Promise<void> {
    return http.delete<void>(offerPath(productId, offerId));
  },

  activate(
    productId: string,
    offerId: string,
    tenantId?: string,
  ): Promise<ProductOffer> {
    return http.post<ProductOffer>(
      `${offerPath(productId, offerId)}/activate`,
      { params: { tenantId } },
    );
  },

  deactivate(
    productId: string,
    offerId: string,
    tenantId?: string,
  ): Promise<ProductOffer> {
    return http.post<ProductOffer>(
      `${offerPath(productId, offerId)}/deactivate`,
      { params: { tenantId } },
    );
  },
};
