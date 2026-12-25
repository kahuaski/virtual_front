import { getApiBaseUrl, http } from "@/lib/http/client";
import type {
  ListSaleNotesParams,
  OrderCustomerInput,
  Paginated,
  ResendSaleNoteEmailInput,
  ResendSaleNoteEmailResponse,
  SaleNote,
} from "@/types/api";

function tenantHeader(tenantId?: string): Record<string, string> | undefined {
  const normalized = tenantId?.trim();
  return normalized ? { "x-tenant-id": normalized } : undefined;
}

export const saleNotesService = {
  list(
    params: ListSaleNotesParams = {},
    signal?: AbortSignal,
  ): Promise<Paginated<SaleNote>> {
    return http.get<Paginated<SaleNote>>("/sale-notes", {
      params,
      headers: tenantHeader(params.tenantId),
      signal,
    });
  },

  getById(id: string, tenantId?: string): Promise<SaleNote> {
    return http.get<SaleNote>(`/sale-notes/${encodeURIComponent(id)}`, {
      headers: tenantHeader(tenantId),
    });
  },

  issueForOrder(
    orderId: string,
    options?: { tenantId?: string; customer?: OrderCustomerInput },
  ): Promise<SaleNote> {
    return http.post<SaleNote>(
      `/orders/${encodeURIComponent(orderId)}/sale-note`,
      {
        headers: tenantHeader(options?.tenantId),
        body: options?.customer ? { customer: options.customer } : undefined,
      },
    );
  },

  resendEmail(
    id: string,
    options?: ResendSaleNoteEmailInput,
  ): Promise<ResendSaleNoteEmailResponse> {
    const email = options?.email?.trim();
    return http.post<ResendSaleNoteEmailResponse>(
      `/sale-notes/${encodeURIComponent(id)}/resend-email`,
      {
        headers: tenantHeader(options?.tenantId),
        body: email ? { email } : undefined,
      },
    );
  },

  getDownloadUrl(id: string): string {
    return `${getApiBaseUrl()}/sale-notes/${encodeURIComponent(id)}/download`;
  },
};
