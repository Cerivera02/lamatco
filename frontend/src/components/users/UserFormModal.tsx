import { useEffect, useState, type FormEvent } from 'react';
import { Modal, ModalFooter, ModalFooterButton, FormLabel, SelectField } from '@/components/ui';
import { TechnicianSpecialtiesField } from '@/components/users/TechnicianSpecialtiesField';
import type { User } from '@/shared/types/auth';
import { ROLE_LABELS, UserRole, normalizeTechnicianSpecialties } from '@/shared/types/auth';
import type { AdminCreatableRole, CreateUserPayload, UpdateUserPayload } from '@/shared/types/user';

interface UserFormModalProps {
  isOpen: boolean;
  isSubmitting: boolean;
  user: User | null;
  defaultRole?: AdminCreatableRole;
  onClose: () => void;
  onCreate: (payload: CreateUserPayload) => Promise<void>;
  onUpdate: (id: string, payload: UpdateUserPayload) => Promise<void>;
}

const CREATE_INITIAL: CreateUserPayload = {
  email: '',
  password: '',
  firstName: '',
  lastName: '',
  role: UserRole.TECNICO,
  technicianSpecialties: [],
};

const ROLE_OPTIONS = [
  { value: UserRole.ADMINISTRADOR, label: ROLE_LABELS[UserRole.ADMINISTRADOR] },
  { value: UserRole.TECNICO, label: ROLE_LABELS[UserRole.TECNICO] },
];

export function UserFormModal({
  isOpen,
  isSubmitting,
  user,
  defaultRole = UserRole.TECNICO,
  onClose,
  onCreate,
  onUpdate,
}: UserFormModalProps) {
  const isEditing = user !== null;
  const [createForm, setCreateForm] = useState<CreateUserPayload>(CREATE_INITIAL);
  const [editForm, setEditForm] = useState<UpdateUserPayload>({
    firstName: '',
    lastName: '',
    isActive: true,
    technicianSpecialties: [],
  });

  useEffect(() => {
    if (!isOpen) {
      setCreateForm({ ...CREATE_INITIAL, role: defaultRole });
      setEditForm({ firstName: '', lastName: '', isActive: true, technicianSpecialties: [] });
      return;
    }

    if (user) {
      setEditForm({
        firstName: user.firstName,
        lastName: user.lastName,
        isActive: user.isActive,
        technicianSpecialties: normalizeTechnicianSpecialties(user.technicianSpecialties),
      });
    } else {
      setCreateForm((prev) => ({ ...prev, role: defaultRole }));
    }
  }, [isOpen, user, defaultRole]);

  const selectedRoleOption =
    ROLE_OPTIONS.find((option) => option.value === createForm.role) ?? ROLE_OPTIONS[1];

  const isTechnicianCreate = createForm.role === UserRole.TECNICO;
  const isTechnicianEdit = user?.role === UserRole.TECNICO;
  const hasSelectedSpecialties = isEditing
    ? !isTechnicianEdit || (editForm.technicianSpecialties?.length ?? 0) > 0
    : !isTechnicianCreate || (createForm.technicianSpecialties?.length ?? 0) > 0;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!hasSelectedSpecialties) {
      return;
    }

    if (isEditing && user) {
      const payload: UpdateUserPayload = {
        firstName: editForm.firstName,
        lastName: editForm.lastName,
        isActive: editForm.isActive,
      };

      if (user.role === UserRole.TECNICO) {
        payload.technicianSpecialties = editForm.technicianSpecialties;
      }

      await onUpdate(user.id, payload);
      return;
    }

    const payload: CreateUserPayload = {
      email: createForm.email,
      password: createForm.password,
      firstName: createForm.firstName,
      lastName: createForm.lastName,
      role: createForm.role,
    };

    if (createForm.role === UserRole.TECNICO) {
      payload.technicianSpecialties = createForm.technicianSpecialties ?? [];
    }

    await onCreate(payload);
  }

  function handleClose() {
    if (isSubmitting) return;
    onClose();
  }

  const formId = isEditing ? 'user-edit-form' : 'user-create-form';

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title={isEditing ? 'Editar usuario' : 'Registrar usuario'}
      description={
        isEditing
          ? `Actualiza los datos de ${user?.email}.`
          : 'Los clientes se registran desde el módulo de Clientes. Aquí puedes crear administradores y técnicos.'
      }
      size="2xl"
      preventClose={isSubmitting}
      footer={
        <ModalFooter>
          <ModalFooterButton variant="ghost" onClick={handleClose} disabled={isSubmitting}>
            Cancelar
          </ModalFooterButton>
          <ModalFooterButton
            variant="primary"
            type="submit"
            form={formId}
            disabled={isSubmitting || !hasSelectedSpecialties}
          >
            {isSubmitting ? 'Guardando...' : isEditing ? 'Guardar cambios' : 'Registrar usuario'}
          </ModalFooterButton>
        </ModalFooter>
      }
    >
      <form id={formId} className="space-y-4" onSubmit={handleSubmit}>
        {isEditing ? (
          <>
            <div className="rounded-card border border-border bg-[var(--brand-bg)] p-4 text-sm">
              <p>
                <span className="text-muted">Correo:</span> <strong>{user?.email}</strong>
              </p>
              <p className="mt-2">
                <span className="text-muted">Rol:</span>{' '}
                <strong>{user ? ROLE_LABELS[user.role] : ''}</strong>
              </p>
            </div>

            {user?.role === UserRole.CLIENTE && (
              <div className="rounded-card border border-border bg-[var(--brand-bg)] p-4 text-sm text-muted">
                Los datos de empresa y contacto del cliente se gestionan en el módulo de Clientes.
              </div>
            )}

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="flex flex-col gap-2">
                <FormLabel htmlFor="editFirstName" required>
                  Nombre
                </FormLabel>
                <input
                  id="editFirstName"
                  className="input-field"
                  value={editForm.firstName ?? ''}
                  onChange={(event) =>
                    setEditForm((prev) => ({ ...prev, firstName: event.target.value }))
                  }
                  required
                  disabled={isSubmitting}
                />
              </div>

              <div className="flex flex-col gap-2">
                <FormLabel htmlFor="editLastName" required>
                  Apellido
                </FormLabel>
                <input
                  id="editLastName"
                  className="input-field"
                  value={editForm.lastName ?? ''}
                  onChange={(event) =>
                    setEditForm((prev) => ({ ...prev, lastName: event.target.value }))
                  }
                  required
                  disabled={isSubmitting}
                />
              </div>
            </div>

            {isTechnicianEdit && (
              <TechnicianSpecialtiesField
                value={editForm.technicianSpecialties ?? []}
                onChange={(technicianSpecialties) =>
                  setEditForm((prev) => ({ ...prev, technicianSpecialties }))
                }
                disabled={isSubmitting}
              />
            )}

            <label className="flex items-center gap-3 rounded-card border border-border p-4">
              <input
                type="checkbox"
                className="h-4 w-4 accent-[var(--brand-primary)]"
                checked={editForm.isActive ?? true}
                onChange={(event) =>
                  setEditForm((prev) => ({ ...prev, isActive: event.target.checked }))
                }
                disabled={isSubmitting}
              />
              <span className="text-sm">
                <strong className="block text-[var(--brand-text)]">Usuario activo</strong>
                <span className="text-muted">Si se desactiva, no podrá iniciar sesión.</span>
              </span>
            </label>
          </>
        ) : (
          <>
            <div className="flex flex-col gap-2">
              <FormLabel htmlFor="role" required>
                Rol
              </FormLabel>
              <SelectField
                inputId="role"
                options={ROLE_OPTIONS}
                value={selectedRoleOption}
                onChange={(option) =>
                  setCreateForm((prev) => ({
                    ...prev,
                    role: (option?.value ?? UserRole.TECNICO) as AdminCreatableRole,
                    technicianSpecialties:
                      option?.value === UserRole.TECNICO ? prev.technicianSpecialties : [],
                  }))
                }
                isDisabled={isSubmitting}
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="flex flex-col gap-2">
                <FormLabel htmlFor="firstName" required>
                  Nombre
                </FormLabel>
                <input
                  id="firstName"
                  className="input-field"
                  value={createForm.firstName}
                  onChange={(event) =>
                    setCreateForm((prev) => ({ ...prev, firstName: event.target.value }))
                  }
                  required
                  disabled={isSubmitting}
                />
              </div>

              <div className="flex flex-col gap-2">
                <FormLabel htmlFor="lastName" required>
                  Apellido
                </FormLabel>
                <input
                  id="lastName"
                  className="input-field"
                  value={createForm.lastName}
                  onChange={(event) =>
                    setCreateForm((prev) => ({ ...prev, lastName: event.target.value }))
                  }
                  required
                  disabled={isSubmitting}
                />
              </div>
            </div>

            {isTechnicianCreate && (
              <TechnicianSpecialtiesField
                value={createForm.technicianSpecialties ?? []}
                onChange={(technicianSpecialties) =>
                  setCreateForm((prev) => ({ ...prev, technicianSpecialties }))
                }
                disabled={isSubmitting}
              />
            )}

            <div className="flex flex-col gap-2">
              <FormLabel htmlFor="email" required>
                Correo electrónico
              </FormLabel>
              <input
                id="email"
                type="email"
                className="input-field"
                value={createForm.email}
                onChange={(event) =>
                  setCreateForm((prev) => ({ ...prev, email: event.target.value }))
                }
                required
                disabled={isSubmitting}
                autoComplete="off"
              />
            </div>

            <div className="flex flex-col gap-2">
              <FormLabel htmlFor="password" required>
                Contraseña temporal
              </FormLabel>
              <input
                id="password"
                type="password"
                className="input-field"
                value={createForm.password}
                onChange={(event) =>
                  setCreateForm((prev) => ({ ...prev, password: event.target.value }))
                }
                required
                minLength={8}
                disabled={isSubmitting}
                autoComplete="new-password"
              />
              <p className="text-xs text-muted">
                Mínimo 8 caracteres.
                {isTechnicianCreate
                  ? ' El técnico la cambiará en su primer acceso.'
                  : ' Compártela de forma segura con el usuario.'}
              </p>
            </div>
          </>
        )}
      </form>
    </Modal>
  );
}
