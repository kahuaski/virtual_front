import { http } from "@/lib/http/client";
import type {
  AuditLog,
  AuditSummary,
  AuditSummaryParams,
  ListAuditLogsParams,
  Paginated,
} from "@/types/api";

function tenantHeader(tenantId?: string): Record<string, string> | undefined {
  const normalized = tenantId?.trim();
  return normalized ? { "x-tenant-id": normalized } : undefined;
}

export const auditService = {
  list(
    params: ListAuditLogsParams = {},
    signal?: AbortSignal,
  ): Promise<Paginated<AuditLog>> {
    return http.get<Paginated<AuditLog>>("/audit-logs", {
      params,
      headers: tenantHeader(params.tenantId),
      signal,
    });
  },

  summary(
    params: AuditSummaryParams = {},
    signal?: AbortSignal,
  ): Promise<AuditSummary> {
    return http.get<AuditSummary>("/audit-logs/summary", {
      params,
      headers: tenantHeader(params.tenantId),
      signal,
    });
  },
};
