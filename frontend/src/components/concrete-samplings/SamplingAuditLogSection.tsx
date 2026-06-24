import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AuditLogDetailModal } from '@/components/audit-logs/AuditLogDetailModal';
import { buildAuditLogColumns } from '@/components/audit-logs/auditLogTableColumns';
import { ListPageState } from '@/components/layout/ListPageLayout';
import { DataTable } from '@/components/ui';
import { auditLogsService } from '@/services/auditLogs.service';
import type { AuditLog } from '@/shared/types/auditLog';
import {
  DEFAULT_PAGE,
  DEFAULT_PAGE_SIZE,
  type PaginationMeta,
} from '@/shared/types/pagination';
import { toastError } from '@/shared/utils/toast';

const emptyPagination: PaginationMeta = {
  page: DEFAULT_PAGE,
  limit: DEFAULT_PAGE_SIZE,
  total: 0,
  totalPages: 0,
};

interface SamplingAuditLogSectionProps {
  samplingId: string;
  samplingCode: string;
  refreshKey?: string | number;
}

export function SamplingAuditLogSection({
  samplingId,
  samplingCode,
  refreshKey,
}: SamplingAuditLogSectionProps) {
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta>(emptyPagination);
  const [page, setPage] = useState(DEFAULT_PAGE);
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE);
  const [isLoading, setIsLoading] = useState(true);
  const [hasLoadError, setHasLoadError] = useState(false);
  const [selectedLogId, setSelectedLogId] = useState<string | null>(null);
  const previousRefreshKeyRef = useRef(refreshKey);

  const loadLogs = useCallback(
    async (targetPage = page, targetLimit = pageSize) => {
      setIsLoading(true);
      setHasLoadError(false);

      try {
        const data = await auditLogsService.getAll({
          page: targetPage,
          limit: targetLimit,
          samplingId,
        });

        if (data.items.length === 0 && data.pagination.total > 0 && targetPage > 1) {
          setPage(data.pagination.totalPages || 1);
          return;
        }

        setLogs(data.items);
        setPagination(data.pagination);
        setPage(data.pagination.page);
        setPageSize(data.pagination.limit);
      } catch (error) {
        setHasLoadError(true);
        toastError(error, 'No se pudo cargar la bitácora del reporte');
      } finally {
        setIsLoading(false);
      }
    },
    [page, pageSize, samplingId],
  );

  useEffect(() => {
    const refreshChanged =
      refreshKey !== undefined && previousRefreshKeyRef.current !== refreshKey;
    previousRefreshKeyRef.current = refreshKey;

    if (refreshChanged) {
      setSelectedLogId(null);
      if (page !== DEFAULT_PAGE) {
        setPage(DEFAULT_PAGE);
        return;
      }
    }

    loadLogs(page, pageSize);
  }, [page, pageSize, samplingId, refreshKey]);

  const columns = useMemo(
    () => buildAuditLogColumns((logId) => setSelectedLogId(logId)),
    [],
  );

  const selectedLog = selectedLogId ? logs.find((log) => log.id === selectedLogId) ?? null : null;
  const isInitialLoading = isLoading && logs.length === 0 && !hasLoadError;
  const isEmpty = !isLoading && !hasLoadError && pagination.total === 0;

  return (
    <section className="space-y-4">
      <div>
        <h2 className="text-lg font-semibold text-[var(--brand-text)]">Bitácora del reporte</h2>
        <p className="mt-1 text-sm text-muted">
          Historial de acciones registradas solo para el muestreo {samplingCode}: creación,
          actualizaciones, ensayos y fotos.
        </p>
      </div>

      <div className="overflow-hidden rounded-card border border-border bg-surface shadow-card">
        {isInitialLoading ? (
          <ListPageState>
            <div className="flex items-center gap-3 text-muted">
              <div className="h-8 w-8 animate-spin rounded-full border-[3px] border-border border-t-primary" />
              Cargando bitácora...
            </div>
          </ListPageState>
        ) : hasLoadError ? (
          <ListPageState>
            <p className="font-medium text-[var(--brand-text)]">No se pudo cargar la bitácora</p>
            <button type="button" className="btn-primary mt-4 sm:w-auto" onClick={() => loadLogs()}>
              Reintentar
            </button>
          </ListPageState>
        ) : isEmpty ? (
          <ListPageState>
            <p className="font-medium text-[var(--brand-text)]">
              Aún no hay registros en la bitácora de este reporte
            </p>
          </ListPageState>
        ) : (
          <div className="flex min-h-[28rem] flex-col">
            <DataTable
              columns={columns}
              data={logs}
              pagination={pagination}
              isLoading={isLoading}
              onPageChange={setPage}
              onPageSizeChange={(limit) => {
                setPageSize(limit);
                setPage(DEFAULT_PAGE);
              }}
            />
          </div>
        )}
      </div>

      <AuditLogDetailModal log={selectedLog} onClose={() => setSelectedLogId(null)} />
    </section>
  );
}
