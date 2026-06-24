import { useEffect, useState, type FormEvent } from 'react';
import { Modal, ModalFooter, ModalFooterButton, FormLabel } from '@/components/ui';
import type { CreateSpecimenPayload, Specimen, UpdateSpecimenPayload } from '@/shared/types/specimen';

interface SpecimenFormModalProps {
  isOpen: boolean;
  isSubmitting: boolean;
  specimen?: Specimen | null;
  onClose: () => void;
  onSubmit: (payload: CreateSpecimenPayload | UpdateSpecimenPayload) => Promise<void>;
}

const FORM_ID = 'specimen-form';

export function SpecimenFormModal({
  isOpen,
  isSubmitting,
  specimen,
  onClose,
  onSubmit,
}: SpecimenFormModalProps) {
  const isEditing = Boolean(specimen);
  const [description, setDescription] = useState('');
  const [abbreviation, setAbbreviation] = useState('');
  const [sortOrder, setSortOrder] = useState('0');
  const [isActive, setIsActive] = useState(true);

  useEffect(() => {
    if (!isOpen) {
      setDescription('');
      setAbbreviation('');
      setSortOrder('0');
      setIsActive(true);
      return;
    }

    if (specimen) {
      setDescription(specimen.description);
      setAbbreviation(specimen.abbreviation);
      setSortOrder(String(specimen.sortOrder));
      setIsActive(specimen.isActive);
      return;
    }

    setDescription('');
    setAbbreviation('');
    setSortOrder('0');
    setIsActive(true);
  }, [isOpen, specimen]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    await onSubmit({
      description: description.trim(),
      abbreviation: abbreviation.trim().toUpperCase(),
      sortOrder: Number(sortOrder) || 0,
      isActive,
    });
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEditing ? 'Editar espécimen' : 'Nuevo espécimen'}
      description="Cada espécimen tiene descripción y abreviación para usarla en códigos y formularios."
    >
      <form id={FORM_ID} className="space-y-4" onSubmit={(event) => void handleSubmit(event)}>
        <div>
          <FormLabel htmlFor="specimenDescription" required>
            Descripción
          </FormLabel>
          <input
            id="specimenDescription"
            className="input-field"
            placeholder="Cilindro 10 x 20 cm"
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            required
            maxLength={200}
          />
        </div>

        <div>
          <FormLabel htmlFor="specimenAbbreviation" required>
            Abreviación
          </FormLabel>
          <input
            id="specimenAbbreviation"
            className="input-field uppercase"
            placeholder="CIL"
            value={abbreviation}
            onChange={(event) => setAbbreviation(event.target.value.toUpperCase())}
            required
            maxLength={20}
            pattern="[A-Za-z0-9]+"
            title="Solo letras y números"
          />
        </div>

        <div>
          <FormLabel htmlFor="specimenSortOrder">Orden</FormLabel>
          <input
            id="specimenSortOrder"
            className="input-field"
            type="number"
            min={0}
            max={9999}
            value={sortOrder}
            onChange={(event) => setSortOrder(event.target.value)}
          />
        </div>

        {isEditing && (
          <label className="flex items-center gap-2 text-sm text-[var(--brand-text)]">
            <input
              type="checkbox"
              checked={isActive}
              onChange={(event) => setIsActive(event.target.checked)}
            />
            Espécimen activo
          </label>
        )}
      </form>

      <ModalFooter>
        <ModalFooterButton type="button" variant="ghost" onClick={onClose} disabled={isSubmitting}>
          Cancelar
        </ModalFooterButton>
        <ModalFooterButton type="submit" form={FORM_ID} variant="primary" disabled={isSubmitting}>
          {isSubmitting ? 'Guardando...' : isEditing ? 'Guardar cambios' : 'Crear espécimen'}
        </ModalFooterButton>
      </ModalFooter>
    </Modal>
  );
}
