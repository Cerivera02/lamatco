import { apiRequest } from './http';
import type { AuditLog, AuditLogsListParams } from '@/shared/types/auditLog';
import type { PaginatedResponse } from '@/shared/types/pagination';
import { buildPaginationQuery } from '@/shared/types/pagination';

function buildAuditQuery(params: AuditLogsListParams = {}): string {
  const base = buildPaginationQuery(params);
  const extra = new URLSearchParams();

  if (params.action) extra.set('action', params.action);
  if (params.entityType) extra.set('entityType', params.entityType);
  if (params.samplingId) extra.set('samplingId', params.samplingId);
  if (params.search) extra.set('search', params.search);
  if (params.fromDate) extra.set('fromDate', params.fromDate);
  if (params.toDate) extra.set('toDate', params.toDate);

  const extraQuery = extra.toString();
  return extraQuery ? `${base}&${extraQuery}` : base;
}

export const auditLogsService = {
  getAll(params: AuditLogsListParams = {}): Promise<PaginatedResponse<AuditLog>> {
    return apiRequest<PaginatedResponse<AuditLog>>(`/audit-logs?${buildAuditQuery(params)}`);
  },

  getById(id: string): Promise<AuditLog> {
    return apiRequest<AuditLog>(`/audit-logs/${id}`);
  },
};
