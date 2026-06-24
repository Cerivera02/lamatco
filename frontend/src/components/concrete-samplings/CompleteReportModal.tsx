import { useEffect, useState, type FormEvent } from 'react';

import { Modal, ModalFooter, ModalFooterButton, FormLabel, DateTimePickerField } from '@/components/ui';

import type {

  CompleteCompressionReportPayload,

  CompressionReport,

  ConcreteSampling,

} from '@/shared/types/concreteSampling';

import {

  ConcreteReportKind,
  computeLoadKgToStrength,
  computeMinimumRequiredLoadKg,
  CYLINDER_AREA_CM2,
  evaluateCompressionCompliance,

  formatReportLoadKg,

  formatReportStrength,

  getReportLabel,

} from '@/shared/types/concreteSampling';

import { dateToIso } from '@/shared/utils/formatDateTime';



interface CompleteReportModalProps {

  isOpen: boolean;

  isSubmitting: boolean;

  sampling: ConcreteSampling | null;

  report: CompressionReport | null;

  onClose: () => void;

  onSubmit: (payload: CompleteCompressionReportPayload) => Promise<void>;

}



const FORM_ID = 'complete-report-form';



export function CompleteReportModal({

  isOpen,

  isSubmitting,

  sampling,

  report,

  onClose,

  onSubmit,

}: CompleteReportModalProps) {

  const [loadKg, setLoadKg] = useState('');

  const [testedAt, setTestedAt] = useState<Date | null>(() => new Date());

  const [notes, setNotes] = useState('');



  useEffect(() => {

    if (isOpen) {

      setLoadKg('');

      setTestedAt(new Date());

      setNotes('');

    }

  }, [isOpen, report?.id]);



  async function handleSubmit(event: FormEvent<HTMLFormElement>) {

    event.preventDefault();

    if (!testedAt) return;



    await onSubmit({

      cylinder1Strength: Number(loadKg),

      testedAt: dateToIso(testedAt),

      notes: notes || undefined,

    });

  }



  function handleClose() {

    if (isSubmitting) return;

    onClose();

  }



  if (!sampling || !report) return null;



  const isReserve = report.kind === ConcreteReportKind.RESERVA;

  const reportLabel = getReportLabel(report.ageDays, report.kind);

  const parsedLoadKg = loadKg ? Math.round(Number(loadKg) * 100) / 100 : null;

  const minimumRequiredLoadKg = computeMinimumRequiredLoadKg(

    sampling.designStrength,

    report.requiredFcPercent,

  );

  const passesPreview =

    parsedLoadKg != null

      ? evaluateCompressionCompliance(

          parsedLoadKg,

          sampling.designStrength,

          report.requiredFcPercent,

        )

      : null;

  const computedStrength =

    parsedLoadKg != null ? computeLoadKgToStrength(parsedLoadKg) : null;



  return (

    <Modal

      isOpen={isOpen}

      onClose={handleClose}

      title={`${reportLabel} — ${sampling.code}`}

      description={`f'c: ${sampling.designStrength} kg/cm² · mínimo ${report.requiredFcPercent}% = ${formatReportLoadKg(minimumRequiredLoadKg)}.`}

      size="lg"

      preventClose={isSubmitting}

      footer={

        <ModalFooter>

          <ModalFooterButton variant="ghost" onClick={handleClose} disabled={isSubmitting}>

            Cancelar

          </ModalFooterButton>

          <ModalFooterButton variant="primary" type="submit" form={FORM_ID} disabled={isSubmitting}>

            {isSubmitting ? 'Guardando...' : 'Registrar ensayo'}

          </ModalFooterButton>

        </ModalFooter>

      }

    >

      <form id={FORM_ID} className="space-y-4" onSubmit={handleSubmit}>

        <div className="rounded-card border border-border bg-[var(--brand-bg)] p-4 text-sm">

          <p>

            <span className="text-muted">Fecha programada de rompido:</span>{' '}

            <strong>{report.scheduledTestDate}</strong>

          </p>

          <p className="mt-2 text-xs text-muted">

            Fórmula: f&apos;c × {report.requiredFcPercent}% × {CYLINDER_AREA_CM2} = carga mínima en kg.

          </p>

          {isReserve && (

            <p className="mt-2 text-muted">

              Cilindro testigo. Se conserva como respaldo del ensayo del mismo periodo.

            </p>

          )}

        </div>



        <div className="flex flex-col gap-2">

          <FormLabel htmlFor="loadKg" required>

            Carga del cilindro (kg)

          </FormLabel>

          <input

            id="loadKg"

            type="number"

            step="1"

            min="1"

            className="input-field"

            value={loadKg}

            onChange={(e) => setLoadKg(e.target.value)}

            required

            disabled={isSubmitting}

            placeholder="Ej. 12000"

          />

        </div>



        <div className="flex flex-col gap-2">

          <FormLabel htmlFor="testedAt">Fecha y hora del ensayo</FormLabel>

          <DateTimePickerField

            inputId="testedAt"

            value={testedAt}

            onChange={setTestedAt}

            isDisabled={isSubmitting}

          />

        </div>



        {parsedLoadKg !== null && (

          <div className="rounded-card border border-border p-4 text-sm">

            <p>

              Carga registrada: <strong>{formatReportLoadKg(parsedLoadKg)}</strong>

            </p>

            {computedStrength != null && (

              <p className="mt-1 text-muted">

                Resistencia equivalente: {formatReportStrength(computedStrength)}

              </p>

            )}

            <p className="mt-1 text-muted">

              Carga mínima exigida ({report.requiredFcPercent}% de f&apos;c):{' '}

              <strong>{formatReportLoadKg(minimumRequiredLoadKg)}</strong>

            </p>

            <p

              className={`mt-2 font-medium ${

                passesPreview ? 'text-success' : 'text-danger'

              }`}

            >

              {passesPreview

                ? 'Pasa la prueba a esta edad.'

                : 'No pasa la prueba a esta edad.'}

            </p>

          </div>

        )}



        <div className="flex flex-col gap-2">

          <FormLabel htmlFor="reportNotes">Notas del ensayo</FormLabel>

          <textarea

            id="reportNotes"

            className="input-field min-h-[80px] resize-y"

            value={notes}

            onChange={(e) => setNotes(e.target.value)}

            disabled={isSubmitting}

          />

        </div>

      </form>

    </Modal>

  );

}

