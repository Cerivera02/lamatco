import { useCallback, useEffect, useMemo, useState } from 'react';
import type { ColumnDef } from '@tanstack/react-table';
import { ListPageLayout, ListPageState } from '@/components/layout/ListPageLayout';
import { ProjectFormModal } from '@/components/projects/ProjectFormModal';
import { DataTable, EditIcon, PlusIcon, StatusBadge, TableActionGroup, TableIconButton } from '@/components/ui';
import { useHeaderActions } from '@/context/HeaderActionsContext';
import { projectsService } from '@/services/projects.service';
import type { AvailableClient, CreateProjectPayload, Project, UpdateProjectPayload } from '@/shared/types/project';
import { PROJECT_STATUS_LABELS } from '@/shared/types/project';
import {
  DEFAULT_PAGE,
  DEFAULT_PAGE_SIZE,
  type PaginationMeta,
} from '@/shared/types/pagination';
import { formatDate } from '@/shared/utils/formatDate';
import { toastError, toastSuccess } from '@/shared/utils/toast';

const emptyPagination: PaginationMeta = {
  page: DEFAULT_PAGE,
  limit: DEFAULT_PAGE_SIZE,
  total: 0,
  totalPages: 0,
};

export function ProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta>(emptyPagination);
  const [page, setPage] = useState(DEFAULT_PAGE);
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE);
  const [availableClients, setAvailableClients] = useState<AvailableClient[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [hasLoadError, setHasLoadError] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const loadProjects = useCallback(async (targetPage = page, targetLimit = pageSize) => {
    setIsLoading(true);
    setHasLoadError(false);
    try {
      const data = await projectsService.getAll({ page: targetPage, limit: targetLimit });

      if (data.items.length === 0 && data.pagination.total > 0 && targetPage > 1) {
        setPage(data.pagination.totalPages || 1);
        return;
      }

      setProjects(data.items);
      setPagination(data.pagination);
      setPage(data.pagination.page);
      setPageSize(data.pagination.limit);
    } catch (error) {
      setHasLoadError(true);
      toastError(error, 'No se pudieron cargar los proyectos');
    } finally {
      setIsLoading(false);
    }
  }, [page, pageSize]);

  useEffect(() => {
    loadProjects(page, pageSize);
  }, [page, pageSize]);

  const columns = useMemo<ColumnDef<Project, unknown>[]>(
    () => [
      {
        id: 'abbreviation',
        header: 'Abreviación',
        cell: ({ row }) => (
          <span className="font-mono text-sm font-semibold">{row.original.abbreviation}</span>
        ),
      },
      {
        id: 'name',
        header: 'Proyecto',
        cell: ({ row }) => (
          <div>
            <strong className="block">{row.original.name}</strong>
            {row.original.description && (
              <span className="line-clamp-1 text-xs text-muted">{row.original.description}</span>
            )}
          </div>
        ),
      },
      {
        id: 'client',
        header: 'Cliente',
        cell: ({ row }) => <strong className="block">{row.original.client.companyName}</strong>,
      },
      {
        id: 'contact',
        header: 'Contacto',
        cell: ({ row }) => (
          <div className="text-muted">
            {row.original.client.firstName} {row.original.client.lastName}
            <span className="mt-0.5 block text-xs">{row.original.client.email}</span>
          </div>
        ),
      },
      {
        id: 'location',
        header: 'Ubicación',
        cell: ({ row }) => <span className="text-muted">{row.original.location ?? '—'}</span>,
      },
      {
        id: 'status',
        header: 'Estado',
        cell: ({ row }) => (
          <StatusBadge
            label={PROJECT_STATUS_LABELS[row.original.status]}
            variant={row.original.isActive ? 'success' : 'danger'}
          />
        ),
      },
      {
        id: 'createdAt',
        header: 'Registro',
        cell: ({ row }) => (
          <span className="text-muted">{formatDate(row.original.createdAt)}</span>
        ),
      },
      {
        id: 'actions',
        header: 'Acciones',
        cell: ({ row }) => (
          <TableActionGroup>
            <TableIconButton
              label="Editar proyecto"
              onClick={() => {
                setSelectedProject(row.original);
                setIsModalOpen(true);
              }}
            >
              <EditIcon />
            </TableIconButton>
          </TableActionGroup>
        ),
      },
    ],
    [],
  );

  const openCreateModal = useCallback(async () => {
    setSelectedProject(null);
    try {
      const clientsData = await projectsService.getActiveClients();
      setAvailableClients(clientsData);
      setIsModalOpen(true);
    } catch (error) {
      toastError(error);
    }
  }, []);

  const headerActions = useMemo(
    () => (
      <TableIconButton
        label="Nuevo proyecto"
        variant="primary"
        onClick={() => void openCreateModal()}
      >
        <PlusIcon />
      </TableIconButton>
    ),
    [openCreateModal],
  );

  useHeaderActions(headerActions);

  async function handleSubmit(payload: CreateProjectPayload | UpdateProjectPayload) {
    setIsSubmitting(true);
    try {
      if (selectedProject) {
        await projectsService.update(selectedProject.id, payload as UpdateProjectPayload);
        toastSuccess('Proyecto actualizado correctamente');
        setIsModalOpen(false);
        setSelectedProject(null);
        await loadProjects(page, pageSize);
      } else {
        await projectsService.create(payload as CreateProjectPayload);
        toastSuccess('Proyecto creado correctamente');
        setIsModalOpen(false);
        await loadProjects(DEFAULT_PAGE, pageSize);
      }
    } catch (error) {
      toastError(error);
    } finally {
      setIsSubmitting(false);
    }
  }

  function handleCloseModal() {
    setIsModalOpen(false);
    setSelectedProject(null);
  }

  function handlePageChange(nextPage: number) {
    setPage(nextPage);
  }

  function handlePageSizeChange(nextLimit: number) {
    setPageSize(nextLimit);
    setPage(DEFAULT_PAGE);
  }

  const isInitialLoading = isLoading && projects.length === 0 && !hasLoadError;
  const isEmpty = !isLoading && !hasLoadError && pagination.total === 0;

  return (
    <>
      <ListPageLayout
        toolbar={
          <div>
            <p className="text-sm font-medium uppercase tracking-wider text-secondary-dark">
              Administración
            </p>
            <h1 className="text-2xl font-bold text-[var(--brand-text)]">Proyectos</h1>
            <p className="mt-1 text-sm text-muted">
              Asigna proyectos a tus clientes. Un cliente puede tener varios proyectos.
            </p>
          </div>
        }
      >
        {isInitialLoading ? (
          <ListPageState>
            <div className="flex items-center gap-3 text-muted">
              <div className="h-8 w-8 animate-spin rounded-full border-[3px] border-border border-t-primary" />
              Cargando proyectos...
            </div>
          </ListPageState>
        ) : hasLoadError ? (
          <ListPageState>
            <p className="font-medium text-[var(--brand-text)]">No se pudo cargar la lista</p>
            <button type="button" className="btn-primary mt-4 sm:w-auto" onClick={() => loadProjects()}>
              Reintentar
            </button>
          </ListPageState>
        ) : isEmpty ? (
          <ListPageState>
            <p className="font-medium text-[var(--brand-text)]">No hay proyectos registrados</p>
            <p className="mt-1 text-sm text-muted">
              Crea un proyecto y asígnalo a un cliente disponible.
            </p>
            <button type="button" className="btn-primary mt-4 sm:w-auto" onClick={() => void openCreateModal()}>
              Crear proyecto
            </button>
          </ListPageState>
        ) : (
          <DataTable
            columns={columns}
            data={projects}
            pagination={pagination}
            isLoading={isLoading}
            onPageChange={handlePageChange}
            onPageSizeChange={handlePageSizeChange}
          />
        )}
      </ListPageLayout>

      <ProjectFormModal
        isOpen={isModalOpen}
        isSubmitting={isSubmitting}
        availableClients={availableClients}
        project={selectedProject}
        onClose={handleCloseModal}
        onSubmit={handleSubmit}
      />
    </>
  );
}
