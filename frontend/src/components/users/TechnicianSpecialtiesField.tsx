import { FormLabel } from '@/components/ui';
import {
  TECHNICIAN_SPECIALTY_LABELS,
  TechnicianSpecialty,
} from '@/shared/types/auth';

interface TechnicianSpecialtiesFieldProps {
  value: TechnicianSpecialty[];
  onChange: (value: TechnicianSpecialty[]) => void;
  disabled?: boolean;
}

const SPECIALTY_OPTIONS = [
  TechnicianSpecialty.CAMPO,
  TechnicianSpecialty.LABORATORIO,
] as const;

export function TechnicianSpecialtiesField({
  value,
  onChange,
  disabled = false,
}: TechnicianSpecialtiesFieldProps) {
  function toggleSpecialty(specialty: TechnicianSpecialty) {
    if (value.includes(specialty)) {
      onChange(value.filter((item) => item !== specialty));
      return;
    }

    onChange([...value, specialty]);
  }

  return (
    <div className="flex flex-col gap-2 sm:col-span-2">
      <FormLabel htmlFor="technicianSpecialties" required>
        Tipo de técnico
      </FormLabel>
      <p className="text-xs text-muted">
        Puedes asignar uno o ambos roles si el técnico trabaja en campo, en laboratorio o en los dos.
      </p>

      <div className="grid gap-3 sm:grid-cols-2">
        {SPECIALTY_OPTIONS.map((specialty) => {
          const isChecked = value.includes(specialty);

          return (
            <label
              key={specialty}
              className={`flex items-start gap-3 rounded-card border p-4 transition-colors ${
                isChecked ? 'border-primary bg-primary-light/40' : 'border-border'
              }`}
            >
              <input
                type="checkbox"
                className="mt-0.5 h-4 w-4 accent-[var(--brand-primary)]"
                checked={isChecked}
                onChange={() => toggleSpecialty(specialty)}
                disabled={disabled}
              />
              <span className="text-sm">
                <strong className="block text-[var(--brand-text)]">
                  {TECHNICIAN_SPECIALTY_LABELS[specialty]}
                </strong>
              </span>
            </label>
          );
        })}
      </div>

      {value.length === 0 && (
        <p className="text-sm text-danger">Selecciona al menos un tipo de técnico.</p>
      )}
    </div>
  );
}
