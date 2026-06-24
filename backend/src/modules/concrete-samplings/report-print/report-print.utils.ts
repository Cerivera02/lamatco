import { CYLINDER_AREA_CM2 } from '../../../config/concrete';
import {
  ConcreteReportKind,
  ConcreteReportStatus,
  PublicConcreteSampling,
  SamplingReportRow,
} from '../concrete-samplings.types';

export const PRINT_NE = 'N/E';

const SHORT_MONTHS = [
  'ene',
  'feb',
  'mar',
  'abr',
  'may',
  'jun',
  'jul',
  'ago',
  'sep',
  'oct',
  'nov',
  'dic',
] as const;

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function h(value: string | number | null | undefined): string {
  if (value == null || value === '') return escapeHtml(PRINT_NE);
  return escapeHtml(String(value));
}

export function formatPrintDateLong(value: string | null | undefined): string {
  if (!value) return PRINT_NE;
  return new Intl.DateTimeFormat('es-MX', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date(value));
}

export function formatPrintDateShort(value: string | null | undefined): string {
  if (!value) return PRINT_NE;
  const date = new Date(value);
  const year = String(date.getFullYear()).slice(-2);
  return `${date.getDate()} ${SHORT_MONTHS[date.getMonth()]} ${year}`;
}

export function formatPrintReportDate(value: string | null | undefined): string {
  if (!value) return PRINT_NE;
  return new Intl.DateTimeFormat('es-MX', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(new Date(value));
}

export function formatPrintTime(value: string | null | undefined): string {
  if (!value) return PRINT_NE;
  return new Intl.DateTimeFormat('es-MX', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  })
    .format(new Date(value))
    .replace(/\s*a\.?\s*m\.?/i, ' a. m.')
    .replace(/\s*p\.?\s*m\.?/i, ' p. m.');
}

export function formatPrintPersonName(
  firstName?: string | null,
  lastName?: string | null,
): string {
  const full = [firstName, lastName].filter(Boolean).join(' ').trim();
  return full ? full.toUpperCase() : PRINT_NE;
}

export function formatPrintLoad(value: number | null | undefined): string {
  if (value == null) return PRINT_NE;
  return Math.round(value).toLocaleString('es-MX');
}

export function formatPrintStrength(value: number | null | undefined): string {
  if (value == null) return PRINT_NE;
  return String(Math.round(value));
}

export function formatPrintComplianceSi(complies: boolean | null | undefined): string {
  if (complies == null) return PRINT_NE;
  return complies ? 'Si' : 'No';
}

export function buildSpecimenNumber(sampling: PublicConcreteSampling, row: SamplingReportRow): string {
  return `${sampling.code}-C${row.cylinderNumber}`;
}

export function getTechnicianName(sampling: PublicConcreteSampling): string {
  if (!sampling.technician) return PRINT_NE;
  return formatPrintPersonName(
    sampling.technician.firstName,
    sampling.technician.lastName,
  );
}

export function getSampledCylindersCount(sampling: PublicConcreteSampling): string {
  if (sampling.sampledCylindersCount != null) {
    return String(sampling.sampledCylindersCount);
  }

  const unique = new Set(
    sampling.reportSheet.rows
      .filter((row) => row.kind !== ConcreteReportKind.RESERVA)
      .map((row) => row.cylinderNumber),
  );

  return unique.size > 0 ? String(unique.size) : PRINT_NE;
}

export function computeCompressionAverages(rows: SamplingReportRow[]) {
  const completed = rows.filter(
    (row) =>
      row.kind === ConcreteReportKind.ENSAYO &&
      row.status === ConcreteReportStatus.COMPLETADO &&
      row.loadKg != null &&
      row.strengthKgCm2 != null,
  );

  if (completed.length === 0) {
    return { avgLoad: PRINT_NE, avgStrength: PRINT_NE };
  }

  const totalLoad = completed.reduce((sum, row) => sum + (row.loadKg ?? 0), 0);
  const totalStrength = completed.reduce((sum, row) => sum + (row.strengthKgCm2 ?? 0), 0);

  return {
    avgLoad: formatPrintLoad(totalLoad / completed.length),
    avgStrength: formatPrintStrength(totalStrength / completed.length),
  };
}

export function getCompressionRows(sampling: PublicConcreteSampling): SamplingReportRow[] {
  return sampling.reportSheet.rows.filter((row) => row.kind === ConcreteReportKind.ENSAYO);
}

export function getReportComments(sampling: PublicConcreteSampling): string {
  const parts = [
    sampling.notes,
    ...sampling.reports.map((report) => report.notes).filter(Boolean),
  ].filter(Boolean);

  return parts.length > 0 ? parts.join(' · ') : PRINT_NE;
}

export const CYLINDER_DIMENSIONS_LABEL = '15 cm x 30 cm';
export const CYLINDER_AREA_LABEL = `${CYLINDER_AREA_CM2}cm2`;

export const REPORT_LEGAL_NOTE =
  'Nota: Estas normas utilizadas en este formato hacen referencia a la norma mexicana NMX-C-403-ONNCCE-1999 Industruia de la costrución concreto hidraulico para uso estructural.';

export const REPORT_DISCLAIMER =
  'LOS RESULTADOS AQUÍ EXPRESADOS SÓLO AFECTAN A LOS ESPECÍMENES ENSAYADOS. NO CONTIENE NINGUNA VALORACIÓN DE NINGUN TIPO SOBRE LOTES O GRUPOS DE MUESTRAS. ÉSTE REPORTE NO DEBERÁ SER REPRODUCIDO PARCIAL O TOTALMENTE, SIN LA APROBACIÓN DE ÉSTE LABORATORIO.';

export const LAB_COORDINATOR_NAME = 'ING. ROBERTO CARLOS RIVERA MEZA';
