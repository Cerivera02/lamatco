import { useEffect, useState, type FormEvent } from 'react';
import { Modal, ModalFooter, ModalFooterButton, FormLabel } from '@/components/ui';
import type { CreateClientPayload } from '@/shared/types/client';

interface ClientFormModalProps {
  isOpen: boolean;
  isSubmitting: boolean;
  onClose: () => void;
  onSubmit: (payload: CreateClientPayload) => Promise<void>;
}

const FORM_ID = 'client-form';

const INITIAL_FORM: CreateClientPayload = {
  email: '',
  password: '',
  firstName: '',
  lastName: '',
  companyName: '',
  phone: '',
  address: '',
  taxId: '',
  notes: '',
};

export function ClientFormModal({
  isOpen,
  isSubmitting,
  onClose,
  onSubmit,
}: ClientFormModalProps) {
  const [form, setForm] = useState<CreateClientPayload>(INITIAL_FORM);

  useEffect(() => {
    if (!isOpen) {
      setForm(INITIAL_FORM);
    }
  }, [isOpen]);

  function handleChange(field: keyof CreateClientPayload, value: string) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    await onSubmit({
      ...form,
      phone: form.phone || undefined,
      address: form.address || undefined,
      taxId: form.taxId || undefined,
      notes: form.notes || undefined,
    });
  }

  function handleClose() {
    if (isSubmitting) return;
    onClose();
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title="Registrar cliente"
      description="Se creará un usuario con rol cliente para acceder al sistema."
      size="2xl"
      preventClose={isSubmitting}
      footer={
        <ModalFooter>
          <ModalFooterButton
            variant="ghost"
            onClick={handleClose}
            disabled={isSubmitting}
          >
            Cancelar
          </ModalFooterButton>
          <ModalFooterButton
            variant="primary"
            type="submit"
            form={FORM_ID}
            disabled={isSubmitting}
          >
            {isSubmitting ? 'Registrando...' : 'Registrar cliente'}
          </ModalFooterButton>
        </ModalFooter>
      }
    >
      <form id={FORM_ID} className="space-y-4" onSubmit={handleSubmit}>
        <fieldset className="space-y-3 rounded-card border border-border p-4">
          <legend className="px-1 text-sm font-semibold text-primary-dark">
            Empresa
          </legend>

          <div className="flex flex-col gap-2">
            <FormLabel htmlFor="companyName" required>
              Nombre de la empresa
            </FormLabel>
            <input
              id="companyName"
              className="input-field"
              value={form.companyName}
              onChange={(e) => handleChange('companyName', e.target.value)}
              required
              disabled={isSubmitting}
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="flex flex-col gap-2">
              <FormLabel htmlFor="taxId">RFC / ID fiscal</FormLabel>
              <input
                id="taxId"
                className="input-field"
                value={form.taxId}
                onChange={(e) => handleChange('taxId', e.target.value)}
                disabled={isSubmitting}
              />
            </div>
            <div className="flex flex-col gap-2">
              <FormLabel htmlFor="phone">Teléfono</FormLabel>
              <input
                id="phone"
                className="input-field"
                value={form.phone}
                onChange={(e) => handleChange('phone', e.target.value)}
                disabled={isSubmitting}
              />
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <FormLabel htmlFor="address">Dirección</FormLabel>
            <input
              id="address"
              className="input-field"
              value={form.address}
              onChange={(e) => handleChange('address', e.target.value)}
              disabled={isSubmitting}
            />
          </div>
        </fieldset>

        <fieldset className="space-y-3 rounded-card border border-border p-4">
          <legend className="px-1 text-sm font-semibold text-primary-dark">
            Contacto y acceso
          </legend>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="flex flex-col gap-2">
              <FormLabel htmlFor="firstName" required>
                Nombre
              </FormLabel>
              <input
                id="firstName"
                className="input-field"
                value={form.firstName}
                onChange={(e) => handleChange('firstName', e.target.value)}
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
                value={form.lastName}
                onChange={(e) => handleChange('lastName', e.target.value)}
                required
                disabled={isSubmitting}
              />
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <FormLabel htmlFor="email" required>
              Correo electrónico
            </FormLabel>
            <input
              id="email"
              type="email"
              className="input-field"
              value={form.email}
              onChange={(e) => handleChange('email', e.target.value)}
              required
              disabled={isSubmitting}
            />
          </div>

          <div className="flex flex-col gap-2">
            <FormLabel htmlFor="password" required>
              Contraseña
            </FormLabel>
            <input
              id="password"
              type="password"
              className="input-field"
              value={form.password}
              onChange={(e) => handleChange('password', e.target.value)}
              minLength={8}
              required
              disabled={isSubmitting}
            />
          </div>
        </fieldset>

        <div className="flex flex-col gap-2">
          <FormLabel htmlFor="notes">Notas</FormLabel>
          <textarea
            id="notes"
            className="input-field min-h-[80px] resize-y"
            value={form.notes}
            onChange={(e) => handleChange('notes', e.target.value)}
            disabled={isSubmitting}
          />
        </div>
      </form>
    </Modal>
  );
}
