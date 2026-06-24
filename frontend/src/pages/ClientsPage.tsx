import { useCallback, useEffect, useMemo, useState } from 'react';
import type { ColumnDef } from '@tanstack/react-table';
import { ClientFormModal } from '@/components/clients/ClientFormModal';
import { ListPageLayout, ListPageState } from '@/components/layout/ListPageLayout';
import { DataTable, PlusIcon, StatusBadge, TableIconButton } from '@/components/ui';
import { useHeaderActions } from '@/context/HeaderActionsContext';
import { clientsService } from '@/services/clients.service';
import type { Client, CreateClientPayload } from '@/shared/types/client';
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

export function ClientsPage() {
  const [clients, setClients] = useState<Client[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta>(emptyPagination);
  const [page, setPage] = useState(DEFAULT_PAGE);
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE);
  const [isLoading, setIsLoading] = useState(true);
  const [hasLoadError, setHasLoadError] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const loadClients = useCallback(async (targetPage = page, targetLimit = pageSize) => {
    setIsLoading(true);
    setHasLoadError(false);
    try {
      const data = await clientsService.getAll({ page: targetPage, limit: targetLimit });

      if (data.items.length === 0 && data.pagination.total > 0 && targetPage > 1) {
        setPage(data.pagination.totalPages || 1);
        return;
      }

      setClients(data.items);
      setPagination(data.pagination);
      setPage(data.pagination.page);
      setPageSize(data.pagination.limit);
    } catch (error) {
      setHasLoadError(true);
      toastError(error, 'No se pudieron cargar los clientes');
    } finally {
      setIsLoading(false);
    }
  }, [page, pageSize]);

  useEffect(() => {
    loadClients(page, pageSize);
  }, [page, pageSize]);

  const columns = useMemo<ColumnDef<Client, unknown>[]>(
    () => [
      {
        id: 'company',
        header: 'Empresa',
        cell: ({ row }) => (
          <div>
            <strong className="block">{row.original.companyName}</strong>
            {row.original.taxId && (
              <span className="text-xs text-muted">{row.original.taxId}</span>
            )}
          </div>
        ),
      },
      {
        id: 'contact',
        header: 'Contacto',
        cell: ({ row }) => `${row.original.firstName} ${row.original.lastName}`,
      },
      {
        id: 'email',
        header: 'Correo',
        cell: ({ row }) => <span className="text-muted">{row.original.email}</span>,
      },
      {
        id: 'phone',
        header: 'Teléfono',
        cell: ({ row }) => <span className="text-muted">{row.original.phone ?? '—'}</span>,
      },
      {
        id: 'status',
        header: 'Estado',
        cell: ({ row }) => {
          const isEnabled = row.original.isActive && row.original.userIsActive;
          return (
            <StatusBadge
              label={isEnabled ? 'Activo' : 'Inactivo'}
              variant={isEnabled ? 'success' : 'danger'}
            />
          );
        },
      },
      {
        id: 'createdAt',
        header: 'Registro',
        cell: ({ row }) => (
          <span className="text-muted">{formatDate(row.original.createdAt)}</span>
        ),
      },
    ],
    [],
  );

  async function handleCreate(payload: CreateClientPayload) {
    setIsSubmitting(true);
    try {
      await clientsService.create(payload);
      setIsModalOpen(false);
      toastSuccess('Cliente registrado correctamente');
      await loadClients(DEFAULT_PAGE, pageSize);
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

  const isInitialLoading = isLoading && clients.length === 0 && !hasLoadError;
  const isEmpty = !isLoading && !hasLoadError && pagination.total === 0;

  const openCreateModal = useCallback(() => {
    setIsModalOpen(true);
  }, []);

  const headerActions = useMemo(
    () => (
      <TableIconButton label="Nuevo cliente" variant="primary" onClick={openCreateModal}>
        <PlusIcon />
      </TableIconButton>
    ),
    [openCreateModal],
  );

  useHeaderActions(headerActions);

  return (
    <>
      <ListPageLayout
        toolbar={
          <div>
            <p className="text-sm font-medium uppercase tracking-wider text-secondary-dark">
              Administración
            </p>
            <h1 className="text-2xl font-bold text-[var(--brand-text)]">Clientes</h1>
            <p className="mt-1 text-sm text-muted">
              Registra clientes con acceso al sistema. Cada cliente puede tener varios proyectos.
            </p>
          </div>
        }
      >
        {isInitialLoading ? (
          <ListPageState>
            <div className="flex items-center gap-3 text-muted">
              <div className="h-8 w-8 animate-spin rounded-full border-[3px] border-border border-t-primary" />
              Cargando clientes...
            </div>
          </ListPageState>
        ) : hasLoadError ? (
          <ListPageState>
            <p className="font-medium text-[var(--brand-text)]">No se pudo cargar la lista</p>
            <p className="mt-1 text-sm text-muted">
              Revisa el mensaje en la notificación e intenta de nuevo.
            </p>
            <button type="button" className="btn-primary mt-4 sm:w-auto" onClick={() => loadClients()}>
              Reintentar
            </button>
          </ListPageState>
        ) : isEmpty ? (
          <ListPageState>
            <p className="font-medium text-[var(--brand-text)]">No hay clientes registrados</p>
            <p className="mt-1 text-sm text-muted">Comienza registrando el primer cliente.</p>
            <button
              type="button"
              className="btn-primary mt-4 sm:w-auto"
              onClick={() => setIsModalOpen(true)}
            >
              Registrar cliente
            </button>
          </ListPageState>
        ) : (
          <DataTable
            columns={columns}
            data={clients}
            pagination={pagination}
            isLoading={isLoading}
            onPageChange={handlePageChange}
            onPageSizeChange={handlePageSizeChange}
          />
        )}
      </ListPageLayout>

      <ClientFormModal
        isOpen={isModalOpen}
        isSubmitting={isSubmitting}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleCreate}
      />
    </>
  );
}
