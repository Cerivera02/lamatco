import { useCallback, useEffect, useMemo, useState } from 'react';
import { AuditLogDetailModal } from '@/components/audit-logs/AuditLogDetailModal';
import { buildAuditLogColumns } from '@/components/audit-logs/auditLogTableColumns';
import { ListPageLayout, ListPageState } from '@/components/layout/ListPageLayout';
import { DataTable, DatePickerField, SelectField } from '@/components/ui';
import { auditLogsService } from '@/services/auditLogs.service';
import {
  AUDIT_ACTION_LABELS,
  AUDIT_ENTITY_LABELS,
  AuditAction,
  AuditEntityType,
  type AuditLog,
} from '@/shared/types/auditLog';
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

const ACTION_OPTIONS = Object.values(AuditAction);
const ENTITY_OPTIONS = Object.values(AuditEntityType);

const ACTION_SELECT_OPTIONS = ACTION_OPTIONS.map((action) => ({
  value: action,
  label: AUDIT_ACTION_LABELS[action],
}));

const ENTITY_SELECT_OPTIONS = ENTITY_OPTIONS.map((entity) => ({
  value: entity,
  label: AUDIT_ENTITY_LABELS[entity],
}));

export function AuditLogsPage() {
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta>(emptyPagination);
  const [page, setPage] = useState(DEFAULT_PAGE);
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE);
  const [isLoading, setIsLoading] = useState(true);
  const [hasLoadError, setHasLoadError] = useState(false);
  const [search, setSearch] = useState('');
  const [actionFilter, setActionFilter] = useState<AuditAction | ''>('');
  const [entityFilter, setEntityFilter] = useState<AuditEntityType | ''>('');
  const [fromDate, setFromDate] = useState<Date | null>(null);
  const [toDate, setToDate] = useState<Date | null>(null);
  const [selectedLogId, setSelectedLogId] = useState<string | null>(null);

  const loadLogs = useCallback(
    async (
      targetPage = page,
      targetLimit = pageSize,
      filters = {
        search,
        action: actionFilter || undefined,
        entityType: entityFilter || undefined,
        fromDate: fromDate ? fromDate.toISOString().slice(0, 10) : undefined,
        toDate: toDate ? toDate.toISOString().slice(0, 10) : undefined,
      },
    ) => {
      setIsLoading(true);
      setHasLoadError(false);

      try {
        const data = await auditLogsService.getAll({
          page: targetPage,
          limit: targetLimit,
          ...filters,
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
        toastError(error, 'No se pudo cargar la bitácora');
      } finally {
        setIsLoading(false);
      }
    },
    [page, pageSize, search, actionFilter, entityFilter, fromDate, toDate],
  );

  useEffect(() => {
    loadLogs(page, pageSize);
  }, [page, pageSize, actionFilter, entityFilter, fromDate, toDate]);

  function handleSearchSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPage(DEFAULT_PAGE);
    loadLogs(DEFAULT_PAGE, pageSize);
  }

  const columns = useMemo(
    () => buildAuditLogColumns((logId) => setSelectedLogId(logId)),
    [],
  );

  const isInitialLoading = isLoading && logs.length === 0 && !hasLoadError;
  const isEmpty = !isLoading && !hasLoadError && pagination.total === 0;
  const selectedLog = selectedLogId ? logs.find((log) => log.id === selectedLogId) ?? null : null;

  const selectedActionFilter = useMemo(
    () => ACTION_SELECT_OPTIONS.find((option) => option.value === actionFilter) ?? null,
    [actionFilter],
  );

  const selectedEntityFilter = useMemo(
    () => ENTITY_SELECT_OPTIONS.find((option) => option.value === entityFilter) ?? null,
    [entityFilter],
  );

  return (
    <>
    <ListPageLayout
      toolbar={
        <div className="flex flex-col gap-4">
          <div>
            <p className="text-sm font-medium uppercase tracking-wider text-secondary-dark">
              Administración
            </p>
            <h1 className="text-2xl font-bold text-[var(--brand-text)]">Bitácora del sistema</h1>
            <p className="mt-1 text-sm text-muted">
              Historial detallado de acciones: usuarios, clientes, proyectos, muestreos y ensayos.
            </p>
          </div>

          <form
            className="grid gap-3 rounded-card border border-border bg-surface p-4 lg:grid-cols-2 xl:grid-cols-4"
            onSubmit={handleSearchSubmit}
          >
            <div className="flex flex-col gap-1 xl:col-span-2">
              <label htmlFor="auditSearch" className="text-xs font-semibold uppercase text-muted">
                Buscar
              </label>
              <input
                id="auditSearch"
                className="input-field"
                placeholder="Resumen, entidad, usuario..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <div className="flex flex-col gap-1">
              <label htmlFor="auditAction" className="text-xs font-semibold uppercase text-muted">
                Acción
              </label>
              <SelectField
                inputId="auditAction"
                options={ACTION_SELECT_OPTIONS}
                value={selectedActionFilter}
                onChange={(option) => {
                  setActionFilter((option?.value ?? '') as AuditAction | '');
                  setPage(DEFAULT_PAGE);
                }}
                placeholder="Todas"
                isClearable
                isSearchable
              />
            </div>

            <div className="flex flex-col gap-1">
              <label htmlFor="auditEntity" className="text-xs font-semibold uppercase text-muted">
                Tipo de entidad
              </label>
              <SelectField
                inputId="auditEntity"
                options={ENTITY_SELECT_OPTIONS}
                value={selectedEntityFilter}
                onChange={(option) => {
                  setEntityFilter((option?.value ?? '') as AuditEntityType | '');
                  setPage(DEFAULT_PAGE);
                }}
                placeholder="Todas"
                isClearable
                isSearchable
              />
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-xs font-semibold uppercase text-muted">Desde</label>
              <DatePickerField value={fromDate} onChange={setFromDate} />
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-xs font-semibold uppercase text-muted">Hasta</label>
              <DatePickerField value={toDate} onChange={setToDate} />
            </div>

            <div className="flex items-end">
              <button type="submit" className="btn-primary sm:w-auto">
                Aplicar filtros
              </button>
            </div>
          </form>
        </div>
      }
    >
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
          <p className="font-medium text-[var(--brand-text)]">No hay registros en la bitácora</p>
        </ListPageState>
      ) : (
        <div className="flex min-h-0 flex-1 flex-col">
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
    </ListPageLayout>

    <AuditLogDetailModal log={selectedLog} onClose={() => setSelectedLogId(null)} />
    </>
  );
}
