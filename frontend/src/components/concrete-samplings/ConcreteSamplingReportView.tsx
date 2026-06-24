import { useMemo } from 'react';
import { ConcreteReportSheet } from '@/components/concrete-samplings/ConcreteReportSheet';
import { SamplingAuditLogSection } from '@/components/concrete-samplings/SamplingAuditLogSection';
import { SlumpPhotoGallery } from '@/components/concrete-samplings/SlumpPhotoGallery';
import type { ConcreteSampling, SamplingReportRow } from '@/shared/types/concreteSampling';
import { formatDate } from '@/shared/utils/formatDate';
import { formatDateTime } from '@/shared/utils/formatDateTime';

interface ConcreteSamplingReportViewProps {
  sampling: ConcreteSampling;
  onRegisterTest?: (row: SamplingReportRow) => void;
  showAuditLog?: boolean;
}

export function ConcreteSamplingReportView({
  sampling,
  onRegisterTest,
  showAuditLog = false,
}: ConcreteSamplingReportViewProps) {
  const auditLogRefreshKey = useMemo(
    () =>
      [
        sampling.updatedAt,
        sampling.reportSheet.completedTests,
        ...sampling.reportSheet.rows.map(
          (row) => `${row.testId}:${row.status}:${row.loadKg ?? ''}:${row.testedAt ?? ''}`,
        ),
      ].join('|'),
    [sampling],
  );

  return (
    <div className="space-y-6">
      <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        <DetailItem label="Fecha del reporte" value={formatDate(sampling.reportDate)} />
        <DetailItem
          label="Técnico de muestreo"
          value={
            sampling.technician
              ? `${sampling.technician.firstName} ${sampling.technician.lastName}`
              : '---'
          }
        />
        <DetailItem label="Código del muestreo" value={sampling.code} />
        <DetailItem
          label="Espécimen"
          value={
            sampling.specimen
              ? `${sampling.specimen.abbreviation} — ${sampling.specimen.description}`
              : '---'
          }
        />
        <DetailItem label="Cliente" value={sampling.project.client.companyName} />
        <DetailItem label="Proyecto" value={sampling.project.name} />
        <DetailItem
          label="Proveedor del concreto"
          value={sampling.concreteSupplier ?? '---'}
        />
        <DetailItem label="Número de remisión" value={sampling.remissionNumber ?? '---'} />
        <DetailItem label="Camión" value={sampling.truckNumber ?? '---'} />
        <DetailItem
          label="Hora salida de la planta"
          value={formatOptionalDateTime(sampling.plantDepartureAt)}
        />
        <DetailItem
          label="Hora inicio de colado en obra"
          value={formatOptionalDateTime(sampling.pourStartAt ?? sampling.sampledAt)}
        />
        <DetailItem
          label="Resistencia del concreto proyecto"
          value={`${sampling.designStrength} kg/cm²`}
        />
        <DetailItem label="Tipo de concreto" value={sampling.concreteType ?? '---'} />
        <DetailItem
          label="Temperatura ambiente"
          value={formatOptionalTemperature(sampling.ambientTemperatureC)}
        />
        <DetailItem
          label="Temperatura concreto"
          value={formatOptionalTemperature(sampling.temperatureC)}
        />
        <DetailItem
          label="Volumen del camión"
          value={formatOptionalVolume(sampling.truckVolume)}
        />
        <DetailItem
          label="Volumen acumulado"
          value={formatOptionalVolume(sampling.accumulatedVolume)}
        />
        <DetailItem
          label="Revenimiento"
          value={sampling.slumpCm != null ? `${sampling.slumpCm} cm` : '---'}
        />
        <DetailItem
          label="Ingeniero encargado"
          value={sampling.responsibleEngineer ?? '---'}
        />
        <DetailItem
          label="Cilindros muestreados"
          value={
            sampling.sampledCylindersCount != null
              ? String(sampling.sampledCylindersCount)
              : '---'
          }
        />
        <DetailItem label="Ubicación de prueba" value={sampling.testLocation ?? '---'} />
        {sampling.element && (
          <DetailItem label="Elemento" value={sampling.element} />
        )}
        {sampling.mixDesign && (
          <DetailItem label="Clave de mezcla" value={sampling.mixDesign} />
        )}
      </section>

      <SlumpPhotoGallery samplingId={sampling.id} photos={sampling.slumpPhotos ?? []} />

      {sampling.notes && (
        <section className="rounded-card border border-border bg-[var(--brand-bg)] p-4 text-sm">
          <p className="text-xs uppercase tracking-wide text-muted">Notas del muestreo</p>
          <p className="mt-1">{sampling.notes}</p>
        </section>
      )}

      <section>
        <p className="mb-3 text-sm text-muted">
          {onRegisterTest
            ? 'Un solo reporte por muestreo. Los valores pendientes se muestran como --- hasta registrar cada ensayo.'
            : 'Un solo reporte por muestreo. Los valores pendientes se muestran como --- hasta que laboratorio registre cada ensayo.'}
        </p>
        <ConcreteReportSheet sampling={sampling} onRegisterTest={onRegisterTest} />
      </section>

      {showAuditLog && (
        <SamplingAuditLogSection
          samplingId={sampling.id}
          samplingCode={sampling.code}
          refreshKey={auditLogRefreshKey}
        />
      )}
    </div>
  );
}

function formatOptionalDateTime(value: string | null | undefined): string {
  if (!value) return '---';
  return formatDateTime(value);
}

function formatOptionalTemperature(value: number | null | undefined): string {
  if (value == null) return '---';
  return `${value} °C`;
}

function formatOptionalVolume(value: number | null | undefined): string {
  if (value == null) return '---';
  return `${value} m³`;
}

function DetailItem({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-card border border-border p-3">
      <p className="text-xs uppercase tracking-wide text-muted">{label}</p>
      <p className="mt-1 font-medium text-[var(--brand-text)]">{value}</p>
    </div>
  );
}
