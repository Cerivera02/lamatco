import { useCallback, useEffect, useMemo, useState } from 'react';
import { Navigate, useSearchParams } from 'react-router-dom';
import type { ColumnDef } from '@tanstack/react-table';
import { UserFormModal } from '@/components/users/UserFormModal';
import { UserResetPasswordModal } from '@/components/users/UserResetPasswordModal';
import { ListPageLayout, ListPageState } from '@/components/layout/ListPageLayout';
import {
  DataTable,
  EditIcon,
  KeyIcon,
  PlusIcon,
  StatusBadge,
  TableActionGroup,
  TableIconButton,
} from '@/components/ui';
import { useAuth } from '@/context/AuthContext';
import { useHeaderActions } from '@/context/HeaderActionsContext';
import { usersService } from '@/services/users.service';
import type { User } from '@/shared/types/auth';
import {
  ROLE_LABELS,
  TECHNICIAN_SPECIALTY_LABELS,
  TechnicianSpecialty,
  UserRole,
  normalizeTechnicianSpecialties,
} from '@/shared/types/auth';
import type {
  AdminCreatableRole,
  CreateUserPayload,
  ResetUserPasswordPayload,
  UpdateUserPayload,
} from '@/shared/types/user';
import {
  DEFAULT_PAGE,
  DEFAULT_PAGE_SIZE,
  type PaginationMeta,
} from '@/shared/types/pagination';
import { formatDate } from '@/shared/utils/formatDate';
import { toastError, toastSuccess } from '@/shared/utils/toast';

type RoleFilter = 'all' | UserRole;

const emptyPagination: PaginationMeta = {
  page: DEFAULT_PAGE,
  limit: DEFAULT_PAGE_SIZE,
  total: 0,
  totalPages: 0,
};

const ROLE_FILTERS: Array<{ id: RoleFilter; label: string }> = [
  { id: 'all', label: 'Todos' },
  { id: UserRole.ADMINISTRADOR, label: 'Administradores' },
  { id: UserRole.TECNICO, label: 'Técnicos' },
  { id: UserRole.CLIENTE, label: 'Clientes' },
];

function parseRoleFilter(value: string | null): RoleFilter {
  if (value === UserRole.ADMINISTRADOR || value === UserRole.TECNICO || value === UserRole.CLIENTE) {
    return value;
  }
  return 'all';
}

export function UsersPage() {
  const { user: currentUser } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const roleFilter = parseRoleFilter(searchParams.get('role'));
  const [users, setUsers] = useState<User[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta>(emptyPagination);
  const [page, setPage] = useState(DEFAULT_PAGE);
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE);
  const [isLoading, setIsLoading] = useState(true);
  const [hasLoadError, setHasLoadError] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isResetModalOpen, setIsResetModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isResetSubmitting, setIsResetSubmitting] = useState(false);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [resetUser, setResetUser] = useState<User | null>(null);

  const createDefaultRole: AdminCreatableRole =
    roleFilter === UserRole.ADMINISTRADOR ? UserRole.ADMINISTRADOR : UserRole.TECNICO;

  const loadUsers = useCallback(
    async (targetPage = page, targetLimit = pageSize, filter = roleFilter) => {
      setIsLoading(true);
      setHasLoadError(false);

      try {
        const data = await usersService.getAll({
          page: targetPage,
          limit: targetLimit,
          role: filter === 'all' ? undefined : filter,
        });

        if (data.items.length === 0 && data.pagination.total > 0 && targetPage > 1) {
          setPage(data.pagination.totalPages || 1);
          return;
        }

        setUsers(data.items);
        setPagination(data.pagination);
        setPage(data.pagination.page);
        setPageSize(data.pagination.limit);
      } catch (error) {
        setHasLoadError(true);
        toastError(error, 'No se pudieron cargar los usuarios');
      } finally {
        setIsLoading(false);
      }
    },
    [page, pageSize, roleFilter],
  );

  useEffect(() => {
    loadUsers(page, pageSize, roleFilter);
  }, [page, pageSize, roleFilter]);

  const openCreateModal = useCallback(() => {
    setSelectedUser(null);
    setIsModalOpen(true);
  }, []);

  const headerActions = useMemo(
    () => (
      <TableIconButton label="Nuevo usuario" variant="primary" onClick={openCreateModal}>
        <PlusIcon />
      </TableIconButton>
    ),
    [openCreateModal],
  );

  useHeaderActions(headerActions);

  function handleRoleFilterChange(nextFilter: RoleFilter) {
    setPage(DEFAULT_PAGE);

    if (nextFilter === 'all') {
      setSearchParams({});
      return;
    }

    setSearchParams({ role: nextFilter });
  }

  function openEditModal(user: User) {
    setSelectedUser(user);
    setIsModalOpen(true);
  }

  function openResetPasswordModal(user: User) {
    setResetUser(user);
    setIsResetModalOpen(true);
  }

  async function handleCreate(payload: CreateUserPayload) {
    setIsSubmitting(true);
    try {
      await usersService.create(payload);
      setIsModalOpen(false);
      toastSuccess('Usuario registrado correctamente');
      await loadUsers(DEFAULT_PAGE, pageSize, roleFilter);
    } catch (error) {
      toastError(error);
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleUpdate(id: string, payload: UpdateUserPayload) {
    setIsSubmitting(true);
    try {
      await usersService.update(id, payload);
      setIsModalOpen(false);
      setSelectedUser(null);
      toastSuccess('Usuario actualizado correctamente');
      await loadUsers(page, pageSize, roleFilter);
    } catch (error) {
      toastError(error);
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleResetPassword(id: string, payload: ResetUserPasswordPayload) {
    setIsResetSubmitting(true);
    try {
      await usersService.resetPassword(id, payload);
      setIsResetModalOpen(false);
      setResetUser(null);
      toastSuccess('Contraseña restablecida correctamente');
      await loadUsers(page, pageSize, roleFilter);
    } catch (error) {
      toastError(error);
    } finally {
      setIsResetSubmitting(false);
    }
  }

  function handlePageChange(nextPage: number) {
    setPage(nextPage);
  }

  function handlePageSizeChange(nextLimit: number) {
    setPageSize(nextLimit);
    setPage(DEFAULT_PAGE);
  }

  const columns = useMemo<ColumnDef<User, unknown>[]>(
    () => [
      {
        id: 'name',
        header: 'Nombre',
        cell: ({ row }) => (
          <strong className="block">
            {row.original.firstName} {row.original.lastName}
          </strong>
        ),
      },
      {
        id: 'email',
        header: 'Correo',
        cell: ({ row }) => <span className="text-muted">{row.original.email}</span>,
      },
      {
        id: 'role',
        header: 'Rol',
        cell: ({ row }) => (
          <span className="inline-flex rounded-full bg-[var(--brand-bg)] px-2.5 py-0.5 text-xs font-medium text-[var(--brand-text)]">
            {ROLE_LABELS[row.original.role]}
          </span>
        ),
      },
      {
        id: 'specialties',
        header: 'Tipo técnico',
        cell: ({ row }) => {
          if (row.original.role !== UserRole.TECNICO) {
            return <span className="text-muted">—</span>;
          }

          const specialties = normalizeTechnicianSpecialties(row.original.technicianSpecialties);
          if (specialties.length === 0) {
            return <span className="text-muted">—</span>;
          }

          return (
            <div className="flex flex-wrap justify-center gap-1">
              {specialties.map((specialty) => (
                <span
                  key={specialty}
                  className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${
                    specialty === TechnicianSpecialty.CAMPO
                      ? 'bg-secondary-light text-secondary-dark'
                      : 'bg-primary-light text-primary-dark'
                  }`}
                >
                  {TECHNICIAN_SPECIALTY_LABELS[specialty]}
                </span>
              ))}
            </div>
          );
        },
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
        id: 'createdAt',
        header: 'Registro',
        cell: ({ row }) => (
          <span className="text-muted">{formatDate(row.original.createdAt)}</span>
        ),
      },
      {
        id: 'actions',
        header: 'Acciones',
        cell: ({ row }) => {
          const isSelf = row.original.id === currentUser?.id;

          return (
            <TableActionGroup>
              <TableIconButton label="Editar usuario" onClick={() => openEditModal(row.original)}>
                <EditIcon />
              </TableIconButton>
              {!isSelf && (
                <TableIconButton
                  label="Restablecer contraseña"
                  onClick={() => openResetPasswordModal(row.original)}
                >
                  <KeyIcon />
                </TableIconButton>
              )}
            </TableActionGroup>
          );
        },
      },
    ],
    [currentUser?.id],
  );

  const isInitialLoading = isLoading && users.length === 0 && !hasLoadError;
  const isEmpty = !isLoading && !hasLoadError && pagination.total === 0;

  return (
    <>
      <ListPageLayout
        toolbar={
          <div className="flex flex-col gap-4">
            <div>
              <p className="text-sm font-medium uppercase tracking-wider text-secondary-dark">
                Administración
              </p>
              <h1 className="text-2xl font-bold text-[var(--brand-text)]">Usuarios</h1>
              <p className="mt-1 text-sm text-muted">
                Gestiona administradores, técnicos y consulta usuarios cliente del sistema.
              </p>
            </div>

            <div className="inline-flex flex-wrap rounded-card border border-border bg-surface p-1">
              {ROLE_FILTERS.map((filter) => (
                <button
                  key={filter.id}
                  type="button"
                  className={`rounded-[10px] px-4 py-2 text-sm font-medium transition-colors ${
                    roleFilter === filter.id
                      ? 'bg-primary text-white'
                      : 'text-muted hover:bg-[var(--brand-bg)]'
                  }`}
                  onClick={() => handleRoleFilterChange(filter.id)}
                >
                  {filter.label}
                </button>
              ))}
            </div>
          </div>
        }
      >
        {isInitialLoading ? (
          <ListPageState>
            <div className="flex items-center gap-3 text-muted">
              <div className="h-8 w-8 animate-spin rounded-full border-[3px] border-border border-t-primary" />
              Cargando usuarios...
            </div>
          </ListPageState>
        ) : hasLoadError ? (
          <ListPageState>
            <p className="font-medium text-[var(--brand-text)]">No se pudo cargar la lista</p>
            <button type="button" className="btn-primary mt-4 sm:w-auto" onClick={() => loadUsers()}>
              Reintentar
            </button>
          </ListPageState>
        ) : isEmpty ? (
          <ListPageState>
            <p className="font-medium text-[var(--brand-text)]">No hay usuarios en este filtro</p>
            <p className="mt-1 text-sm text-muted">
              {roleFilter === UserRole.CLIENTE
                ? 'Los usuarios cliente se crean al registrar un cliente.'
                : 'Registra un nuevo usuario con el botón del encabezado.'}
            </p>
            {roleFilter !== UserRole.CLIENTE && (
              <button type="button" className="btn-primary mt-4 sm:w-auto" onClick={openCreateModal}>
                Registrar usuario
              </button>
            )}
          </ListPageState>
        ) : (
          <DataTable
            columns={columns}
            data={users}
            pagination={pagination}
            isLoading={isLoading}
            onPageChange={handlePageChange}
            onPageSizeChange={handlePageSizeChange}
          />
        )}
      </ListPageLayout>

      <UserFormModal
        isOpen={isModalOpen}
        isSubmitting={isSubmitting}
        user={selectedUser}
        defaultRole={createDefaultRole}
        onClose={() => {
          setIsModalOpen(false);
          setSelectedUser(null);
        }}
        onCreate={handleCreate}
        onUpdate={handleUpdate}
      />

      <UserResetPasswordModal
        isOpen={isResetModalOpen}
        isSubmitting={isResetSubmitting}
        user={resetUser}
        onClose={() => {
          setIsResetModalOpen(false);
          setResetUser(null);
        }}
        onSubmit={handleResetPassword}
      />
    </>
  );
}

export function TechniciansRedirectPage() {
  return <Navigate to="/usuarios?role=tecnico" replace />;
}
