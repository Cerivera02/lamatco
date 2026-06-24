import { useEffect, useMemo, useState, type FormEvent, type ReactNode } from 'react';
import { Modal, ModalFooter, ModalFooterButton, FormLabel, SelectField, DateTimePickerField } from '@/components/ui';
import { SlumpPhotoPicker } from '@/components/concrete-samplings/SlumpPhotoPicker';
import { useAuth } from '@/context/AuthContext';
import { specimensService } from '@/services/specimens.service';
import { concreteSamplingsService } from '@/services/concreteSamplings.service';
import type { Specimen } from '@/shared/types/specimen';
import type {
  ActiveProjectOption,
  CreateConcreteSamplingPayload,
  CylinderScheduleFormItem,
} from '@/shared/types/concreteSampling';
import {
  countSampledCylinders,
  createDefaultCylinderScheduleForm,
  cylinderScheduleFormToTestSchedule,
  DEFAULT_REPORTS_DESCRIPTION,
  defaultRequiredFcPercentForAge,
  MAX_SAMPLING_CYLINDERS,
} from '@/shared/types/concreteSampling';
import { formatDate } from '@/shared/utils/formatDate';
import { dateToIso, toApiDateString, todayDate } from '@/shared/utils/formatDateTime';

interface ConcreteSamplingFormModalProps {
  isOpen: boolean;
  isSubmitting: boolean;
  activeProjects: ActiveProjectOption[];
  onClose: () => void;
  onSubmit: (payload: CreateConcreteSamplingPayload, slumpPhotos: File[]) => Promise<void>;
}

const FORM_ID = 'concrete-sampling-form';

const INITIAL_FORM = {
  projectId: '',
  specimenId: '',
  concreteSupplier: '',
  remissionNumber: '',
  truckNumber: '',
  designStrength: '',
  concreteType: '',
  ambientTemperatureC: '',
  temperatureC: '',
  truckVolume: '',
  accumulatedVolume: '',
  slumpCm: '',
  responsibleEngineer: '',
  testLocation: '',
  notes: '',
};

function parseOptionalNumber(value: string): number | null {
  if (!value.trim()) return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

export function ConcreteSamplingFormModal({
  isOpen,
  isSubmitting,
  activeProjects,
  onClose,
  onSubmit,
}: ConcreteSamplingFormModalProps) {
  const { user } = useAuth();
  const [form, setForm] = useState(INITIAL_FORM);
  const [slumpPhotos, setSlumpPhotos] = useState<File[]>([]);
  const [cylinderSchedule, setCylinderSchedule] = useState<CylinderScheduleFormItem[]>(() =>
    createDefaultCylinderScheduleForm(),
  );
  const [reportDatePreview] = useState(() => toApiDateString(todayDate()));
  const [plantDepartureAt, setPlantDepartureAt] = useState(() => new Date());
  const [pourStartAt, setPourStartAt] = useState(() => new Date());
  const [nextCode, setNextCode] = useState<string | null>(null);
  const [isLoadingCode, setIsLoadingCode] = useState(false);
  const [specimens, setSpecimens] = useState<Specimen[]>([]);
  const [isLoadingSpecimens, setIsLoadingSpecimens] = useState(false);

  const projectOptions = useMemo(
    () =>
      activeProjects.map((project) => ({
        value: project.id,
        label: `${project.companyName} — ${project.name}`,
      })),
    [activeProjects],
  );

  const selectedProject =
    projectOptions.find((option) => option.value === form.projectId) ?? null;

  const specimenOptions = useMemo(
    () =>
      specimens.map((item) => ({
        value: item.id,
        label: `${item.abbreviation} — ${item.description}`,
      })),
    [specimens],
  );

  const selectedSpecimen =
    specimenOptions.find((option) => option.value === form.specimenId) ?? null;

  useEffect(() => {
    if (!isOpen) {
      setForm(INITIAL_FORM);
      setSlumpPhotos([]);
      setCylinderSchedule(createDefaultCylinderScheduleForm());
      setPlantDepartureAt(new Date());
      setPourStartAt(new Date());
      setNextCode(null);
      setSpecimens([]);
      return;
    }

    let cancelled = false;
    setIsLoadingSpecimens(true);

    specimensService
      .getActive()
      .then((items) => {
        if (!cancelled) setSpecimens(items);
      })
      .catch(() => {
        if (!cancelled) setSpecimens([]);
      })
      .finally(() => {
        if (!cancelled) setIsLoadingSpecimens(false);
      });

    return () => {
      cancelled = true;
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen || !form.projectId || !form.specimenId) {
      setNextCode(null);
      return;
    }

    let cancelled = false;
    setIsLoadingCode(true);

    concreteSamplingsService
      .getNextCode(form.projectId, form.specimenId)
      .then((data) => {
        if (!cancelled) setNextCode(data.code);
      })
      .catch(() => {
        if (!cancelled) setNextCode(null);
      })
      .finally(() => {
        if (!cancelled) setIsLoadingCode(false);
      });

    return () => {
      cancelled = true;
    };
  }, [isOpen, form.projectId, form.specimenId]);

  useEffect(() => {
    if (isOpen && activeProjects.length === 1) {
      setForm((prev) => ({ ...prev, projectId: activeProjects[0].id }));
    }
  }, [isOpen, activeProjects]);

  function handleChange(field: keyof typeof form, value: string) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (slumpPhotos.length === 0) {
      return;
    }

    if (!form.specimenId) {
      return;
    }

    const pourStartIso = dateToIso(pourStartAt);
    const hasMissingPercent = cylinderSchedule.some((item) => {
      const ageDays = Number(item.ageDays);
      return !item.requiredFcPercent && !defaultRequiredFcPercentForAge(ageDays);
    });
    if (hasMissingPercent) {
      return;
    }

    const testSchedule = cylinderScheduleFormToTestSchedule(cylinderSchedule);
    const sampledCylindersCount = countSampledCylinders(cylinderSchedule);

    await onSubmit(
      {
        projectId: form.projectId,
        specimenId: form.specimenId,
        sampledAt: pourStartIso,
        pourStartAt: pourStartIso,
        plantDepartureAt: dateToIso(plantDepartureAt),
        designStrength: Number(form.designStrength),
        slumpCm: parseOptionalNumber(form.slumpCm),
        temperatureC: parseOptionalNumber(form.temperatureC),
        concreteSupplier: form.concreteSupplier || null,
        remissionNumber: form.remissionNumber || null,
        truckNumber: form.truckNumber || null,
        concreteType: form.concreteType || null,
        ambientTemperatureC: parseOptionalNumber(form.ambientTemperatureC),
        truckVolume: parseOptionalNumber(form.truckVolume),
        accumulatedVolume: parseOptionalNumber(form.accumulatedVolume),
        responsibleEngineer: form.responsibleEngineer || null,
        sampledCylindersCount,
        testLocation: form.testLocation || null,
        testSchedule,
        notes: form.notes || undefined,
      },
      slumpPhotos,
    );
  }

  const totalCylinders = countSampledCylinders(cylinderSchedule);
  const canAddCylinder = totalCylinders < MAX_SAMPLING_CYLINDERS;
  const MIN_CYLINDER_ROWS = 3;

  function updateCylinderItem(index: number, patch: Partial<CylinderScheduleFormItem>) {
    setCylinderSchedule((prev) =>
      prev.map((item, itemIndex) => {
        if (itemIndex !== index) return item;

        const next = { ...item, ...patch };
        if (patch.ageDays != null) {
          const ageDays = Number(patch.ageDays);
          const standardPercent = defaultRequiredFcPercentForAge(ageDays);
          if (standardPercent) {
            next.requiredFcPercent = standardPercent;
          }
        }
        return next;
      }),
    );
  }

  function addCylinder() {
    if (!canAddCylinder) return;
    setCylinderSchedule((prev) => [
      ...prev,
      { ageDays: '28', isWitness: false, requiredFcPercent: '90' },
    ]);
  }

  function removeCylinder(index: number) {
    if (cylinderSchedule.length <= MIN_CYLINDER_ROWS) return;
    setCylinderSchedule((prev) => prev.filter((_, itemIndex) => itemIndex !== index));
  }

  function applyStandardTemplate() {
    setCylinderSchedule(createDefaultCylinderScheduleForm());
  }

  function handleClose() {
    if (isSubmitting) return;
    onClose();
  }

  const noProjectsAvailable = activeProjects.length === 0;

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title="Nuevo muestreo de concreto"
      description="Registra los datos de campo del colado. Al guardar se crea el reporte de ensayos asociado."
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
            form={FORM_ID}
            disabled={isSubmitting || noProjectsAvailable || slumpPhotos.length === 0 || !form.specimenId}
          >
            {isSubmitting ? 'Guardando...' : 'Registrar muestreo'}
          </ModalFooterButton>
        </ModalFooter>
      }
    >
      {noProjectsAvailable ? (
        <div className="rounded-card border border-border bg-[var(--brand-bg)] p-4 text-sm text-muted">
          No hay proyectos activos. Crea un proyecto antes de registrar muestreos.
        </div>
      ) : (
        <form id={FORM_ID} className="space-y-6" onSubmit={handleSubmit}>
          <FormSection title="Registro del reporte">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-card border border-border bg-[var(--brand-bg)] p-4">
                <p className="text-xs uppercase tracking-wide text-muted">Fecha del reporte</p>
                <p className="mt-1 font-medium text-[var(--brand-text)]">
                  {formatDate(reportDatePreview)}
                </p>
                <p className="mt-1 text-xs text-muted">Se asigna automáticamente al guardar.</p>
              </div>
              <div className="rounded-card border border-border bg-[var(--brand-bg)] p-4">
                <p className="text-xs uppercase tracking-wide text-muted">Técnico de muestreo</p>
                <p className="mt-1 font-medium text-[var(--brand-text)]">
                  {user ? `${user.firstName} ${user.lastName}` : '—'}
                </p>
              </div>
            </div>
          </FormSection>

          <FormSection title="Proyecto">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="flex flex-col gap-2 sm:col-span-2">
                <FormLabel htmlFor="projectId" required>
                  Proyecto
                </FormLabel>
                <SelectField
                  inputId="projectId"
                  options={projectOptions}
                  value={selectedProject}
                  onChange={(option) => handleChange('projectId', option?.value ?? '')}
                  placeholder="Selecciona un proyecto"
                  isDisabled={isSubmitting}
                  isSearchable
                  noOptionsMessage="No hay proyectos activos"
                />
              </div>

              <div className="flex flex-col gap-2 sm:col-span-2">
                <FormLabel htmlFor="specimenId" required>
                  Espécimen
                </FormLabel>
                <SelectField
                  inputId="specimenId"
                  options={specimenOptions}
                  value={selectedSpecimen}
                  onChange={(option) => handleChange('specimenId', option?.value ?? '')}
                  placeholder={
                    isLoadingSpecimens ? 'Cargando espécimenes...' : 'Selecciona el espécimen'
                  }
                  isDisabled={isSubmitting || isLoadingSpecimens || specimens.length === 0}
                  isSearchable
                  noOptionsMessage="No hay espécimenes activos en catálogos"
                />
                {specimens.length === 0 && !isLoadingSpecimens && (
                  <p className="text-xs text-muted">
                    Registra espécimenes en Catálogos → Espécimen antes de crear muestreos.
                  </p>
                )}
              </div>

              {form.projectId && form.specimenId && (
                <div className="rounded-card border border-border bg-[var(--brand-bg)] p-4 sm:col-span-2">
                  <p className="text-xs uppercase tracking-wide text-muted">Código del muestreo</p>
                  <p className="mt-1 text-lg font-bold text-primary-dark">
                    {isLoadingCode ? 'Calculando…' : (nextCode ?? '—')}
                  </p>
                  <p className="mt-1 text-xs text-muted">
                    Formato: CONC-ESPECIMEN-PROY-C001
                  </p>
                </div>
              )}
            </div>
          </FormSection>

          <FormSection title="Proveedor y remisión">
            <div className="grid gap-4 sm:grid-cols-2">
              <TextField
                id="concreteSupplier"
                label="Proveedor del concreto"
                value={form.concreteSupplier}
                onChange={(value) => handleChange('concreteSupplier', value)}
                disabled={isSubmitting}
              />
              <TextField
                id="remissionNumber"
                label="Número de remisión"
                value={form.remissionNumber}
                onChange={(value) => handleChange('remissionNumber', value)}
                disabled={isSubmitting}
              />
              <TextField
                id="truckNumber"
                label="Camión"
                value={form.truckNumber}
                onChange={(value) => handleChange('truckNumber', value)}
                disabled={isSubmitting}
              />
            </div>
          </FormSection>

          <FormSection title="Horarios">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="flex flex-col gap-2">
                <FormLabel htmlFor="plantDepartureAt" required>
                  Hora salida de la planta
                </FormLabel>
                <DateTimePickerField
                  inputId="plantDepartureAt"
                  value={plantDepartureAt}
                  onChange={(date) => date && setPlantDepartureAt(date)}
                  isDisabled={isSubmitting}
                />
              </div>
              <div className="flex flex-col gap-2">
                <FormLabel htmlFor="pourStartAt" required>
                  Hora inicio de colado en obra
                </FormLabel>
                <DateTimePickerField
                  inputId="pourStartAt"
                  value={pourStartAt}
                  onChange={(date) => date && setPourStartAt(date)}
                  isDisabled={isSubmitting}
                />
              </div>
            </div>
          </FormSection>

          <FormSection title="Características del concreto">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="flex flex-col gap-2">
                <FormLabel htmlFor="designStrength" required>
                  Resistencia del concreto proyecto (kg/cm²)
                </FormLabel>
                <input
                  id="designStrength"
                  type="number"
                  step="0.01"
                  min="1"
                  className="input-field"
                  value={form.designStrength}
                  onChange={(e) => handleChange('designStrength', e.target.value)}
                  required
                  disabled={isSubmitting}
                />
              </div>
              <TextField
                id="concreteType"
                label="Tipo de concreto"
                value={form.concreteType}
                onChange={(value) => handleChange('concreteType', value)}
                disabled={isSubmitting}
              />
              <NumberField
                id="ambientTemperatureC"
                label="Temperatura ambiente (°C)"
                value={form.ambientTemperatureC}
                onChange={(value) => handleChange('ambientTemperatureC', value)}
                disabled={isSubmitting}
              />
              <NumberField
                id="temperatureC"
                label="Temperatura concreto (°C)"
                value={form.temperatureC}
                onChange={(value) => handleChange('temperatureC', value)}
                disabled={isSubmitting}
              />
              <NumberField
                id="truckVolume"
                label="Volumen del camión (m³)"
                value={form.truckVolume}
                onChange={(value) => handleChange('truckVolume', value)}
                disabled={isSubmitting}
                step="0.01"
              />
              <NumberField
                id="accumulatedVolume"
                label="Volumen acumulado (m³)"
                value={form.accumulatedVolume}
                onChange={(value) => handleChange('accumulatedVolume', value)}
                disabled={isSubmitting}
                step="0.01"
              />
            </div>
          </FormSection>

          <FormSection title="Revenimiento">
            <div className="grid gap-4 sm:grid-cols-2">
              <NumberField
                id="slumpCm"
                label="Revenimiento (cm)"
                value={form.slumpCm}
                onChange={(value) => handleChange('slumpCm', value)}
                disabled={isSubmitting}
                step="0.1"
              />
              <SlumpPhotoPicker
                photos={slumpPhotos}
                onChange={setSlumpPhotos}
                disabled={isSubmitting}
              />
              {slumpPhotos.length === 0 && (
                <p className="text-sm text-danger sm:col-span-2">
                  Debes adjuntar al menos una fotografía de la prueba de revenimiento.
                </p>
              )}
            </div>
          </FormSection>

          <FormSection title="Muestreo">
            <div className="grid gap-4 sm:grid-cols-2">
              <TextField
                id="responsibleEngineer"
                label="Ingeniero encargado"
                value={form.responsibleEngineer}
                onChange={(value) => handleChange('responsibleEngineer', value)}
                disabled={isSubmitting}
              />
              <TextField
                id="testLocation"
                label="Ubicación de prueba"
                value={form.testLocation}
                onChange={(value) => handleChange('testLocation', value)}
                disabled={isSubmitting}
              />
            </div>
          </FormSection>

          <FormSection title="Programación de ensayos">
            <div className="space-y-4">
              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  className="h-10 rounded-card border border-border px-4 text-sm text-[var(--brand-text)] hover:bg-[var(--brand-bg)] disabled:opacity-50"
                  onClick={applyStandardTemplate}
                  disabled={isSubmitting}
                >
                  Plantilla estándar (7, 14 y 28 días · testigo en 28)
                </button>
                <button
                  type="button"
                  className="h-10 rounded-card border border-border px-4 text-sm text-[var(--brand-text)] hover:bg-[var(--brand-bg)] disabled:opacity-50"
                  onClick={addCylinder}
                  disabled={isSubmitting || !canAddCylinder}
                >
                  + Agregar cilindro
                </button>
              </div>

              <div className="overflow-hidden rounded-card border border-border">
                <table className="min-w-full text-sm">
                  <thead className="border-b border-border bg-[var(--brand-bg)] text-xs uppercase tracking-wide text-muted">
                    <tr>
                      <th className="px-4 py-3 text-left font-medium">Cilindro</th>
                      <th className="px-4 py-3 text-left font-medium">Días para tronado</th>
                      <th className="px-4 py-3 text-left font-medium">% f&apos;c requerido</th>
                      <th className="px-4 py-3 text-left font-medium">Testigo</th>
                      <th className="px-4 py-3 text-left font-medium" />
                    </tr>
                  </thead>
                  <tbody>
                    {cylinderSchedule.map((item, index) => (
                      <tr key={index} className="border-b border-border last:border-b-0">
                        <td className="px-4 py-3 font-medium">#{index + 1}</td>
                        <td className="px-4 py-3">
                          <input
                            type="number"
                            min="1"
                            max="3650"
                            step="1"
                            className="input-field max-w-[8rem]"
                            value={item.ageDays}
                            onChange={(e) =>
                              updateCylinderItem(index, { ageDays: e.target.value })
                            }
                            disabled={isSubmitting}
                            required
                          />
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2">
                            <input
                              type="number"
                              min="1"
                              max="100"
                              step="1"
                              className="input-field max-w-[6rem]"
                              value={item.requiredFcPercent}
                              onChange={(e) =>
                                updateCylinderItem(index, { requiredFcPercent: e.target.value })
                              }
                              disabled={isSubmitting}
                              required={
                                !defaultRequiredFcPercentForAge(Number(item.ageDays))
                              }
                              placeholder={
                                defaultRequiredFcPercentForAge(Number(item.ageDays)) || 'Ej. 75'
                              }
                            />
                            <span className="text-xs text-muted">%</span>
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <label className="inline-flex items-center gap-2 text-sm">
                            <input
                              type="checkbox"
                              checked={item.isWitness}
                              onChange={(e) =>
                                updateCylinderItem(index, { isWitness: e.target.checked })
                              }
                              disabled={isSubmitting}
                            />
                            <span className="text-muted">
                              Testigo <span className="text-xs">(×2 cilindros)</span>
                            </span>
                          </label>
                        </td>
                        <td className="px-4 py-3">
                          {cylinderSchedule.length > MIN_CYLINDER_ROWS && (
                            <button
                              type="button"
                              className="text-sm text-danger hover:underline disabled:opacity-50"
                              onClick={() => removeCylinder(index)}
                              disabled={isSubmitting}
                            >
                              Quitar
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <p className="text-sm text-muted">
                {DEFAULT_REPORTS_DESCRIPTION} Total: <strong>{totalCylinders} cilindros</strong>.
                {!canAddCylinder && (
                  <span className="mt-1 block">
                    Máximo {MAX_SAMPLING_CYLINDERS} cilindros por muestreo.
                  </span>
                )}
              </p>
            </div>
          </FormSection>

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
      )}
    </Modal>
  );
}

function FormSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="space-y-3">
      <h3 className="text-sm font-semibold text-primary-dark">{title}</h3>
      {children}
    </section>
  );
}

function TextField({
  id,
  label,
  value,
  onChange,
  disabled,
  className,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
  className?: string;
}) {
  return (
    <div className={`flex flex-col gap-2 ${className ?? ''}`}>
      <FormLabel htmlFor={id}>{label}</FormLabel>
      <input
        id={id}
        className="input-field"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        disabled={disabled}
      />
    </div>
  );
}

function NumberField({
  id,
  label,
  value,
  onChange,
  disabled,
  step = '0.1',
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
  step?: string;
}) {
  return (
    <div className="flex flex-col gap-2">
      <FormLabel htmlFor={id}>{label}</FormLabel>
      <input
        id={id}
        type="number"
        step={step}
        className="input-field"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        disabled={disabled}
      />
    </div>
  );
}
