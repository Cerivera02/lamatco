import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import type { ColumnDef } from '@tanstack/react-table';
import { ConcreteSamplingFormModal } from '@/components/concrete-samplings/ConcreteSamplingFormModal';
import { ListPageLayout, ListPageState } from '@/components/layout/ListPageLayout';
import { DataTable, DatePickerField, ExternalLinkIcon, PlusIcon, TableIconLink, TableIconButton } from '@/components/ui';
import { useAuth } from '@/context/AuthContext';
import { useHeaderActions } from '@/context/HeaderActionsContext';
import { concreteSamplingsService } from '@/services/concreteSamplings.service';
import type {
  ActiveProjectOption,
  ConcreteSampling,
  CreateConcreteSamplingPayload,
  PendingReport,
} from '@/shared/types/concreteSampling';
import { getReportLabel } from '@/shared/types/concreteSampling';
import { formatDateTime, toApiDateString, todayDate } from '@/shared/utils/formatDateTime';
import { formatDate } from '@/shared/utils/formatDate';
import {
  DEFAULT_PAGE,
  DEFAULT_PAGE_SIZE,
  type PaginationMeta,
} from '@/shared/types/pagination';
import { getConcreteSamplingReportPath } from '@/shared/utils/appRoutes';
import {
  canCompleteCompressionReport,
  canCreateConcreteSampling,
} from '@/shared/utils/concreteSamplingPermissions';
import { toastError, toastSuccess } from '@/shared/utils/toast';

type ViewMode = 'all' | 'pending';

const emptyPagination: PaginationMeta = {
  page: DEFAULT_PAGE,
  limit: DEFAULT_PAGE_SIZE,
  total: 0,
  totalPages: 0,
};

export function ConcreteSamplingsPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const canCreateSampling = user ? canCreateConcreteSampling(user) : false;
  const canRegisterTests = user ? canCompleteCompressionReport(user) : false;
  const [viewMode, setViewMode] = useState<ViewMode>('all');
  const [samplings, setSamplings] = useState<ConcreteSampling[]>([]);
  const [pendingReports, setPendingReports] = useState<PendingReport[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta>(emptyPagination);
  const [page, setPage] = useState(DEFAULT_PAGE);
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE);
  const [pendingDate, setPendingDate] = useState(todayDate);
  const [activeProjects, setActiveProjects] = useState<ActiveProjectOption[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [hasLoadError, setHasLoadError] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const loadSamplings = useCallback(async (targetPage = page, targetLimit = pageSize) => {
    setIsLoading(true);
    setHasLoadError(false);
    try {
      const data = await concreteSamplingsService.getAll({ page: targetPage, limit: targetLimit });

      if (data.items.length === 0 && data.pagination.total > 0 && targetPage > 1) {
        setPage(data.pagination.totalPages || 1);
        return;
      }

      setSamplings(data.items);
      setPagination(data.pagination);
      setPage(data.pagination.page);
      setPageSize(data.pagination.limit);
    } catch (error) {
      setHasLoadError(true);
      toastError(error, 'No se pudieron cargar los muestreos');
    } finally {
      setIsLoading(false);
    }
  }, [page, pageSize]);

  const loadPending = useCallback(async (date = pendingDate) => {
    setIsLoading(true);
    setHasLoadError(false);
    try {
      const data = await concreteSamplingsService.getPendingReports(toApiDateString(date));
      setPendingReports(data);
    } catch (error) {
      setHasLoadError(true);
      toastError(error, 'No se pudieron cargar los ensayos pendientes');
    } finally {
      setIsLoading(false);
    }
  }, [pendingDate]);

  useEffect(() => {
    if (user && canRegisterTests && !canCreateSampling) {
      setViewMode('pending');
    }
  }, [user, canRegisterTests, canCreateSampling]);

  useEffect(() => {
    if (viewMode === 'all') {
      loadSamplings(page, pageSize);
    } else {
      loadPending(pendingDate);
    }
  }, [viewMode, page, pageSize, pendingDate]);

  const samplingColumns = useMemo<ColumnDef<ConcreteSampling, unknown>[]>(
    () => [
      {
        id: 'code',
        header: 'Código',
        cell: ({ row }) => (
          <Link
            to={getConcreteSamplingReportPath(row.original.id)}
            className="font-semibold text-primary hover:underline"
          >
            {row.original.code}
          </Link>
        ),
      },
      {
        id: 'project',
        header: 'Proyecto',
        cell: ({ row }) => (
          <div>
            <strong className="block">{row.original.project.name}</strong>
            <span className="text-xs text-muted">{row.original.project.client.companyName}</span>
          </div>
        ),
      },
      {
        id: 'reportDate',
        header: 'Fecha reporte',
        cell: ({ row }) => (
          <span className="text-muted">{formatDate(row.original.reportDate)}</span>
        ),
      },
      {
        id: 'technician',
        header: 'Técnico',
        cell: ({ row }) => (
          <span className="text-muted">
            {row.original.technician
              ? `${row.original.technician.firstName} ${row.original.technician.lastName}`
              : '—'}
          </span>
        ),
      },
      {
        id: 'sampledAt',
        header: 'Colado',
        cell: ({ row }) => (
          <div className="text-muted">
            <span className="block">{formatDateTime(row.original.pourStartAt ?? row.original.sampledAt)}</span>
            {row.original.testLocation && (
              <span className="mt-0.5 block text-xs">{row.original.testLocation}</span>
            )}
          </div>
        ),
      },
      {
        id: 'cylinders',
        header: 'Cilindros',
        cell: ({ row }) => (
          <span className="text-muted">
            {row.original.sampledCylindersCount ?? row.original.reportSheet.totalTests}
          </span>
        ),
      },
      {
        id: 'progress',
        header: 'Avance',
        cell: ({ row }) => (
          <span className="text-muted">
            {row.original.reportSheet.completedTests}/{row.original.reportSheet.totalTests}
          </span>
        ),
      },
      {
        id: 'actions',
        header: 'Acciones',
        cell: ({ row }) => (
          <TableIconLink
            label="Ver reporte"
            to={getConcreteSamplingReportPath(row.original.id)}
          >
            <ExternalLinkIcon />
          </TableIconLink>
        ),
      },
    ],
    [],
  );

  const pendingColumns = useMemo<ColumnDef<PendingReport, unknown>[]>(
    () => [
      {
        id: 'code',
        header: 'Muestreo',
        cell: ({ row }) => (
          <div>
            <Link
              to={getConcreteSamplingReportPath(row.original.samplingId)}
              className="block font-semibold text-primary hover:underline"
            >
              {row.original.samplingCode}
            </Link>
            <span className="text-xs text-muted">{row.original.element ?? 'Sin elemento'}</span>
          </div>
        ),
      },
      {
        id: 'project',
        header: 'Proyecto',
        cell: ({ row }) => (
          <div>
            <strong className="block">{row.original.project.name}</strong>
            <span className="text-xs text-muted">{row.original.project.companyName}</span>
          </div>
        ),
      },
      {
        id: 'pendingTest',
        header: 'Ensayo pendiente',
        cell: ({ row }) => (
          <span>{getReportLabel(row.original.ageDays, row.original.kind)}</span>
        ),
      },
      {
        id: 'actions',
        header: 'Acciones',
        cell: ({ row }) => (
          <TableIconLink
            label="Ver reporte"
            to={getConcreteSamplingReportPath(row.original.samplingId)}
            variant="primary"
          >
            <ExternalLinkIcon />
          </TableIconLink>
        ),
      },
    ],
    [],
  );

  const openCreateModal = useCallback(async () => {
    try {
      const projects = await concreteSamplingsService.getActiveProjects();
      setActiveProjects(projects);
      setIsModalOpen(true);
    } catch (error) {
      toastError(error);
    }
  }, []);

  const headerActions = useMemo(
    () =>
      canCreateSampling ? (
        <TableIconButton
          label="Nuevo muestreo"
          variant="primary"
          onClick={() => void openCreateModal()}
        >
          <PlusIcon />
        </TableIconButton>
      ) : null,
    [canCreateSampling, openCreateModal],
  );

  useHeaderActions(headerActions);

  async function handleCreate(payload: CreateConcreteSamplingPayload, slumpPhotos: File[]) {
    setIsSubmitting(true);
    try {
      const created = await concreteSamplingsService.create(payload);
      await concreteSamplingsService.uploadSlumpPhotos(created.id, slumpPhotos);
      setIsModalOpen(false);
      toastSuccess('Muestreo, reporte y fotografías guardados correctamente');
      if (viewMode === 'all') {
        await loadSamplings(DEFAULT_PAGE, pageSize);
      } else {
        await loadPending(pendingDate);
      }
      navigate(getConcreteSamplingReportPath(created.id));
    } catch (error) {
      toastError(error);
    } finally {
      setIsSubmitting(false);
    }
  }

  function handlePageChange(nextPage: number) {
    setPage(nextPage);
  }

  function handlePageSizeChange(nextLimit: number) {
    setPageSize(nextLimit);
    setPage(DEFAULT_PAGE);
  }

  const isInitialLoading =
    isLoading &&
    ((viewMode === 'all' && samplings.length === 0) ||
      (viewMode === 'pending' && pendingReports.length === 0)) &&
    !hasLoadError;

  const isEmpty =
    !isLoading &&
    !hasLoadError &&
    (viewMode === 'all' ? pagination.total === 0 : pendingReports.length === 0);

  return (
    <>
      <ListPageLayout
        toolbar={
          <div className="flex flex-col gap-4">
            <div>
              <p className="text-sm font-medium uppercase tracking-wider text-secondary-dark">
                Laboratorio
              </p>
              <h1 className="text-2xl font-bold text-[var(--brand-text)]">Muestreos de concreto</h1>
              <p className="mt-1 text-sm text-muted">
                {canRegisterTests && !canCreateSampling
                  ? 'Consulta los muestreos de campo y registra las resistencias al romper cada cilindro.'
                  : canCreateSampling && !canRegisterTests
                    ? 'Registra muestreos de campo con los datos del colado y las fotografías de revenimiento.'
                    : 'Gestiona muestreos de campo y registra los resultados de laboratorio.'}
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="inline-flex rounded-card border border-border bg-surface p-1">
                <button
                  type="button"
                  className={`rounded-[10px] px-4 py-2 text-sm font-medium transition-colors ${
                    viewMode === 'all'
                      ? 'bg-primary text-white'
                      : 'text-muted hover:bg-[var(--brand-bg)]'
                  }`}
                  onClick={() => setViewMode('all')}
                >
                  Todos los reportes
                </button>
                <button
                  type="button"
                  className={`rounded-[10px] px-4 py-2 text-sm font-medium transition-colors ${
                    viewMode === 'pending'
                      ? 'bg-primary text-white'
                      : 'text-muted hover:bg-[var(--brand-bg)]'
                  }`}
                  onClick={() => setViewMode('pending')}
                >
                  Pendientes de rompido
                </button>
              </div>

              {viewMode === 'pending' && (
                <div className="flex items-center gap-2">
                  <label htmlFor="pendingDate" className="text-sm text-muted">
                    Hasta:
                  </label>
                  <div className="w-[11rem]">
                    <DatePickerField
                      inputId="pendingDate"
                      value={pendingDate}
                      onChange={(date) => date && setPendingDate(date)}
                    />
                  </div>
                </div>
              )}
            </div>
          </div>
        }
      >
        {isInitialLoading ? (
          <ListPageState>
            <div className="flex items-center gap-3 text-muted">
              <div className="h-8 w-8 animate-spin rounded-full border-[3px] border-border border-t-primary" />
              Cargando...
            </div>
          </ListPageState>
        ) : hasLoadError ? (
          <ListPageState>
            <p className="font-medium text-[var(--brand-text)]">No se pudo cargar la información</p>
            <button
              type="button"
              className="btn-primary mt-4 sm:w-auto"
              onClick={() => (viewMode === 'all' ? loadSamplings() : loadPending())}
            >
              Reintentar
            </button>
          </ListPageState>
        ) : isEmpty ? (
          <ListPageState>
            <p className="font-medium text-[var(--brand-text)]">
              {viewMode === 'all'
                ? 'No hay muestreos registrados'
                : 'No hay ensayos pendientes para esta fecha'}
            </p>
            {viewMode === 'all' && canCreateSampling && (
              <button type="button" className="btn-primary mt-4 sm:w-auto" onClick={() => void openCreateModal()}>
                Registrar muestreo
              </button>
            )}
          </ListPageState>
        ) : viewMode === 'all' ? (
          <DataTable
            columns={samplingColumns}
            data={samplings}
            pagination={pagination}
            isLoading={isLoading}
            onPageChange={handlePageChange}
            onPageSizeChange={handlePageSizeChange}
          />
        ) : (
          <DataTable
            columns={pendingColumns}
            data={pendingReports}
            pagination={{
              page: 1,
              limit: pendingReports.length || 1,
              total: pendingReports.length,
              totalPages: 1,
            }}
            isLoading={isLoading}
            onPageChange={() => undefined}
            onPageSizeChange={() => undefined}
          />
        )}
      </ListPageLayout>

      <ConcreteSamplingFormModal
        isOpen={isModalOpen}
        isSubmitting={isSubmitting}
        activeProjects={activeProjects}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleCreate}
      />
    </>
  );
}

