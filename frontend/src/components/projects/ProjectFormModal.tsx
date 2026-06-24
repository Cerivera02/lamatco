import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { Modal, ModalFooter, ModalFooterButton, FormLabel, SelectField } from '@/components/ui';
import type {
  AvailableClient,
  CreateProjectPayload,
  Project,
  UpdateProjectPayload,
} from '@/shared/types/project';
import { PROJECT_STATUS_OPTIONS, ProjectStatus } from '@/shared/types/project';

interface ProjectFormModalProps {
  isOpen: boolean;
  isSubmitting: boolean;
  availableClients: AvailableClient[];
  project?: Project | null;
  onClose: () => void;
  onSubmit: (payload: CreateProjectPayload | UpdateProjectPayload) => Promise<void>;
}

const FORM_ID = 'project-form';

const INITIAL_FORM = {
  clientId: '',
  name: '',
  abbreviation: '',
  description: '',
  location: '',
  status: ProjectStatus.ACTIVO,
};

export function ProjectFormModal({
  isOpen,
  isSubmitting,
  availableClients,
  project,
  onClose,
  onSubmit,
}: ProjectFormModalProps) {
  const isEditing = Boolean(project);
  const [form, setForm] = useState(INITIAL_FORM);

  const clientOptions = useMemo(() => {
    const options = availableClients.map((client) => ({
      value: client.id,
      label: `${client.companyName} — ${client.firstName} ${client.lastName}`,
    }));

    if (project && !options.some((option) => option.value === project.clientId)) {
      options.unshift({
        value: project.clientId,
        label: `${project.client.companyName} — ${project.client.firstName} ${project.client.lastName}`,
      });
    }

    return options;
  }, [availableClients, project]);

  const statusOptions = useMemo(
    () =>
      PROJECT_STATUS_OPTIONS.map((option) => ({
        value: option.value,
        label: option.label,
      })),
    [],
  );

  const selectedClient = clientOptions.find((option) => option.value === form.clientId) ?? null;

  const selectedStatus =
    statusOptions.find((option) => option.value === form.status) ?? statusOptions[0] ?? null;

  useEffect(() => {
    if (!isOpen) {
      setForm(INITIAL_FORM);
      return;
    }

    if (project) {
      setForm({
        clientId: project.clientId,
        name: project.name,
        abbreviation: project.abbreviation,
        description: project.description ?? '',
        location: project.location ?? '',
        status: project.status,
      });
      return;
    }

    setForm(INITIAL_FORM);
  }, [isOpen, project]);

  useEffect(() => {
    if (isOpen && !isEditing && availableClients.length === 1) {
      setForm((prev) => ({ ...prev, clientId: availableClients[0].id }));
    }
  }, [isOpen, isEditing, availableClients]);

  function handleChange(field: keyof typeof form, value: string) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const payload = {
      name: form.name,
      abbreviation: form.abbreviation,
      description: form.description || undefined,
      location: form.location || undefined,
      status: form.status,
    };

    if (isEditing) {
      await onSubmit(payload);
      return;
    }

    await onSubmit({
      ...payload,
      clientId: form.clientId,
    });
  }

  function handleClose() {
    if (isSubmitting) return;
    onClose();
  }

  const noClientsAvailable = !isEditing && availableClients.length === 0;

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title={isEditing ? 'Editar proyecto' : 'Nuevo proyecto'}
      description={
        isEditing
          ? 'Actualiza la información del proyecto. El cliente no se puede cambiar.'
          : 'Selecciona el cliente al que pertenece este proyecto.'
      }
      size="lg"
      preventClose={isSubmitting}
      footer={
        <ModalFooter>
          <ModalFooterButton variant="ghost" onClick={handleClose} disabled={isSubmitting}>
            Cancelar
          </ModalFooterButton>
          <ModalFooterButton
            variant="primary"
            type="submit"
            form={FORM_ID}
            disabled={isSubmitting || noClientsAvailable}
          >
            {isSubmitting ? 'Guardando...' : isEditing ? 'Guardar cambios' : 'Crear proyecto'}
          </ModalFooterButton>
        </ModalFooter>
      }
    >
      {noClientsAvailable ? (
        <div className="rounded-card border border-border bg-[var(--brand-bg)] p-4 text-sm text-muted">
          No hay clientes activos registrados. Primero crea un cliente en la sección Clientes.
        </div>
      ) : (
        <form id={FORM_ID} className="space-y-4" onSubmit={handleSubmit}>
          {!isEditing && (
            <input type="hidden" name="clientId" value={form.clientId} required readOnly />
          )}

          <div className="flex flex-col gap-2">
            <FormLabel htmlFor="clientId" required>
              Cliente
            </FormLabel>
            <SelectField
              inputId="clientId"
              options={clientOptions}
              value={selectedClient}
              onChange={(option) => handleChange('clientId', option?.value ?? '')}
              placeholder="Selecciona un cliente"
              isDisabled={isSubmitting || isEditing}
              isSearchable={!isEditing}
              noOptionsMessage="No hay clientes disponibles"
            />
          </div>

          <div className="flex flex-col gap-2">
            <FormLabel htmlFor="name" required>
              Nombre del proyecto
            </FormLabel>
            <input
              id="name"
              className="input-field"
              value={form.name}
              onChange={(e) => handleChange('name', e.target.value)}
              required
              disabled={isSubmitting}
            />
          </div>

          <div className="flex flex-col gap-2">
            <FormLabel htmlFor="abbreviation" required>
              Abreviación del proyecto
            </FormLabel>
            <input
              id="abbreviation"
              className="input-field uppercase"
              placeholder="OBR1"
              value={form.abbreviation}
              onChange={(e) => handleChange('abbreviation', e.target.value.toUpperCase())}
              required
              disabled={isSubmitting}
              maxLength={20}
              pattern="[A-Za-z0-9]+"
              title="Solo letras y números"
            />
            <p className="text-xs text-muted">
              Se usa en el código del muestreo: CONC-ESPECIMEN-<strong>PROY</strong>-C001
            </p>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="flex flex-col gap-2">
              <FormLabel htmlFor="status" required>
                Estado
              </FormLabel>
              <SelectField
                inputId="status"
                options={statusOptions}
                value={selectedStatus}
                onChange={(option) =>
                  handleChange('status', option?.value ?? ProjectStatus.ACTIVO)
                }
                isDisabled={isSubmitting}
                isSearchable={false}
                isClearable={false}
                menuPortal
              />
            </div>
            <div className="flex flex-col gap-2">
              <FormLabel htmlFor="location">Ubicación</FormLabel>
              <input
                id="location"
                className="input-field"
                value={form.location}
                onChange={(e) => handleChange('location', e.target.value)}
                disabled={isSubmitting}
              />
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <FormLabel htmlFor="description">Descripción</FormLabel>
            <textarea
              id="description"
              className="input-field min-h-[100px] resize-y"
              value={form.description}
              onChange={(e) => handleChange('description', e.target.value)}
              disabled={isSubmitting}
            />
          </div>
        </form>
      )}
    </Modal>
  );
}
