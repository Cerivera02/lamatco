import { useCallback, useEffect, useMemo, useState } from 'react';
import { Navigate } from 'react-router-dom';
import type { ColumnDef } from '@tanstack/react-table';
import { SpecimenFormModal } from '@/components/specimens/SpecimenFormModal';
import { findCatalogHubEntry } from '@/config/catalogHub';
import { ListPageLayout, ListPageState } from '@/components/layout/ListPageLayout';
import {
  DataTable,
  EditIcon,
  PlusIcon,
  StatusBadge,
  TableActionGroup,
  TableIconButton,
} from '@/components/ui';
import { useBreadcrumbTail } from '@/context/BreadcrumbContext';
import { useHeaderActions } from '@/context/HeaderActionsContext';
import { specimensService } from '@/services/specimens.service';
import type { Specimen } from '@/shared/types/specimen';
import {
  DEFAULT_PAGE,
  DEFAULT_PAGE_SIZE,
  type PaginationMeta,
} from '@/shared/types/pagination';
import { toastError, toastSuccess } from '@/shared/utils/toast';

const emptyPagination: PaginationMeta = {
  page: DEFAULT_PAGE,
  limit: DEFAULT_PAGE_SIZE,
  total: 0,
  totalPages: 0,
};

interface SpecimensPageProps {
  catalogSlug: string;
}

export function SpecimensPage({ catalogSlug }: SpecimensPageProps) {
  const hubEntry = findCatalogHubEntry(catalogSlug);
  const [items, setItems] = useState<Specimen[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta>(emptyPagination);
  const [page, setPage] = useState(DEFAULT_PAGE);
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE);
  const [isLoadingItems, setIsLoadingItems] = useState(false);
  const [hasItemsError, setHasItemsError] = useState(false);
  const [isItemModalOpen, setIsItemModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [selectedItem, setSelectedItem] = useState<Specimen | null>(null);

  useBreadcrumbTail(hubEntry?.name ?? 'Catálogo');

  const loadItems = useCallback(
    async (targetPage = page, targetLimit = pageSize) => {
      setIsLoadingItems(true);
      setHasItemsError(false);

      try {
        const data = await specimensService.getAll({
          page: targetPage,
          limit: targetLimit,
        });

        if (data.items.length === 0 && data.pagination.total > 0 && targetPage > 1) {
          setPage(data.pagination.totalPages || 1);
          return;
        }

        setItems(data.items);
        setPagination(data.pagination);
        setPage(data.pagination.page);
        setPageSize(data.pagination.limit);
      } catch (error) {
        setHasItemsError(true);
        toastError(error, 'No se pudieron cargar los espécimenes');
      } finally {
        setIsLoadingItems(false);
      }
    },
    [page, pageSize],
  );

  useEffect(() => {
    if (!hubEntry) return;
    void loadItems(page, pageSize);
  }, [hubEntry, page, pageSize, loadItems]);

  const openCreateItemModal = useCallback(() => {
    setSelectedItem(null);
    setIsItemModalOpen(true);
  }, []);

  const headerActions = useMemo(
    () => (
      <TableIconButton label="Nuevo espécimen" variant="primary" onClick={openCreateItemModal}>
        <PlusIcon />
      </TableIconButton>
    ),
    [openCreateItemModal],
  );

  useHeaderActions(hubEntry ? headerActions : null);

  const columns = useMemo<ColumnDef<Specimen, unknown>[]>(
    () => [
      {
        id: 'description',
        header: 'Descripción',
        cell: ({ row }) => (
          <strong className="block text-[var(--brand-text)]">{row.original.description}</strong>
        ),
      },
      {
        id: 'abbreviation',
        header: 'Abreviación',
        cell: ({ row }) => (
          <span className="font-mono text-sm font-semibold">{row.original.abbreviation}</span>
        ),
      },
      {
        id: 'sortOrder',
        header: 'Orden',
        cell: ({ row }) => <span className="text-muted">{row.original.sortOrder}</span>,
      },
      {
        id: 'status',
        header: 'Estado',
        cell: ({ row }) => (
          <StatusBadge
            label={row.original.isActive ? 'Activo' : 'Inactivo'}
            variant={row.original.isActive ? 'success' : 'danger'}
          />
        ),
      },
      {
        id: 'actions',
        header: 'Acciones',
        cell: ({ row }) => (
          <TableActionGroup>
            <TableIconButton
              label="Editar espécimen"
              onClick={() => {
                setSelectedItem(row.original);
                setIsItemModalOpen(true);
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

  async function handleSaveItem(
    payload:
      | Parameters<typeof specimensService.create>[0]
      | Parameters<typeof specimensService.update>[1],
  ) {
    setIsSubmitting(true);
    try {
      if (selectedItem) {
        await specimensService.update(selectedItem.id, payload);
        toastSuccess('Espécimen actualizado correctamente');
      } else {
        await specimensService.create(payload as Parameters<typeof specimensService.create>[0]);
        toastSuccess('Espécimen creado correctamente');
      }

      setIsItemModalOpen(false);
      setSelectedItem(null);
      await loadItems(DEFAULT_PAGE, pageSize);
      setPage(DEFAULT_PAGE);
    } catch (error) {
      toastError(error);
    } finally {
      setIsSubmitting(false);
    }
  }

  if (!hubEntry) {
    return <Navigate to="/catalogos" replace />;
  }

  const isInitialLoading = isLoadingItems && items.length === 0 && !hasItemsError;
  const isEmpty = !isLoadingItems && !hasItemsError && pagination.total === 0;

  return (
    <>
      <ListPageLayout
        toolbar={
          <div className="flex flex-col gap-4">
            <div>
              <p className="text-sm font-medium uppercase tracking-wider text-secondary-dark">
                Catálogo
              </p>
              <h1 className="text-2xl font-bold text-[var(--brand-text)]">{hubEntry.name}</h1>
              <p className="mt-1 text-sm text-muted">{hubEntry.description}</p>
            </div>
          </div>
        }
      >
        {isInitialLoading ? (
          <ListPageState>
            <div className="flex items-center gap-3 text-muted">
              <div className="h-8 w-8 animate-spin rounded-full border-[3px] border-border border-t-primary" />
              Cargando espécimenes...
            </div>
          </ListPageState>
        ) : hasItemsError ? (
          <ListPageState>
            <p className="font-medium text-[var(--brand-text)]">No se pudieron cargar los espécimenes</p>
            <button
              type="button"
              className="btn-primary mt-4 sm:w-auto"
              onClick={() => void loadItems()}
            >
              Reintentar
            </button>
          </ListPageState>
        ) : isEmpty ? (
          <ListPageState>
            <p className="font-medium text-[var(--brand-text)]">No hay espécimenes registrados</p>
            <p className="mt-1 text-sm text-muted">
              Agrega descripción y abreviación para usarlas en muestreos y códigos.
            </p>
            <button type="button" className="btn-primary mt-4 sm:w-auto" onClick={openCreateItemModal}>
              Crear espécimen
            </button>
          </ListPageState>
        ) : (
          <DataTable
            columns={columns}
            data={items}
            pagination={pagination}
            isLoading={isLoadingItems}
            onPageChange={setPage}
            onPageSizeChange={(limit) => {
              setPageSize(limit);
              setPage(DEFAULT_PAGE);
            }}
          />
        )}
      </ListPageLayout>

      <SpecimenFormModal
        isOpen={isItemModalOpen}
        isSubmitting={isSubmitting}
        specimen={selectedItem}
        onClose={() => {
          setIsItemModalOpen(false);
          setSelectedItem(null);
        }}
        onSubmit={handleSaveItem}
      />
    </>
  );
}
