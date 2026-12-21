import { http } from "@/lib/http/client";
import type {
  ApproveTransferEvidenceInput,
  ApproveTransferEvidenceResponse,
  EcuadorBankInfo,
  ListTransferEvidencesParams,
  Paginated,
  PaymentEvidence,
  RecordTransferEvidenceInput,
  RecordTransferEvidenceResponse,
  RejectTransferEvidenceInput,
  RejectTransferEvidenceResponse,
} from "@/types/api";

function tenantHeaders(tenantId?: string): Record<string, string> | undefined {
  const normalized = tenantId?.trim();
  return normalized ? { "x-tenant-id": normalized } : undefined;
}

export const paymentsService = {
  listTransferEvidences(
    params: ListTransferEvidencesParams = {},
    signal?: AbortSignal,
  ): Promise<Paginated<PaymentEvidence>> {
    return http.get<Paginated<PaymentEvidence>>("/payments/transfer/evidence", {
      params,
      headers: tenantHeaders(params.tenantId),
      signal,
    });
  },

  recordTransferEvidence(
    input: RecordTransferEvidenceInput,
  ): Promise<RecordTransferEvidenceResponse> {
    return http.post<RecordTransferEvidenceResponse>(
      "/payments/transfer/evidence",
      {
        body: input,
        headers: tenantHeaders(input.tenantId),
      },
    );
  },

  approveTransferEvidence(
    evidenceId: string,
    input: ApproveTransferEvidenceInput,
  ): Promise<ApproveTransferEvidenceResponse> {
    return http.post<ApproveTransferEvidenceResponse>(
      `/payments/transfer/evidence/${encodeURIComponent(evidenceId)}/approve`,
      {
        body: input,
        headers: tenantHeaders(input.tenantId),
      },
    );
  },

  rejectTransferEvidence(
    evidenceId: string,
    input: RejectTransferEvidenceInput = {},
  ): Promise<RejectTransferEvidenceResponse> {
    return http.post<RejectTransferEvidenceResponse>(
      `/payments/transfer/evidence/${encodeURIComponent(evidenceId)}/reject`,
      {
        body: input,
        headers: tenantHeaders(input.tenantId),
      },
    );
  },

  listEcuadorBanks(
    signal?: AbortSignal,
  ): Promise<{ items: EcuadorBankInfo[] }> {
    return http.get<{ items: EcuadorBankInfo[] }>("/storefront/banks", {
      skipAuth: true,
      skipRefresh: true,
      signal,
    });
  },
};
