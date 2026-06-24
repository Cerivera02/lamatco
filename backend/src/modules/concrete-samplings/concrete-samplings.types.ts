import {
  toPublicFieldData,
  type ConcreteSamplingFieldData,
  type ConcreteSamplingFieldDataRecord,
  type PublicConcreteSamplingFieldData,
} from './concrete-samplings.field-data';
import { CYLINDER_AREA_CM2 } from '../../config/concrete';

export type { ConcreteSamplingFieldData, PublicConcreteSamplingFieldData };

export const CONCRETE_SAMPLING_CODE_PREFIX = 'CONC';

export interface SamplingCodeParts {
  specimenAbbreviation: string;
  projectAbbreviation: string;
  zeroBasedCount: number;
}

export function formatSamplingCode(parts: SamplingCodeParts): string {
  const number = parts.zeroBasedCount + 1;
  const consecutive = String(number).padStart(3, '0');
  return `${CONCRETE_SAMPLING_CODE_PREFIX}-${parts.specimenAbbreviation}-${parts.projectAbbreviation}-C${consecutive}`;
}

export enum ConcreteReportStatus {
  PENDIENTE = 'pendiente',
  COMPLETADO = 'completado',
}

export enum ConcreteReportKind {
  ENSAYO = 'ensayo',
  RESERVA = 'reserva',
}

export enum ConcreteSamplingAttachmentKind {
  SLUMP = 'slump',
}

export const MAX_SAMPLING_CYLINDERS = 20;

export { CYLINDER_AREA_CM2 };

/** % de f'c exigido en edades típicas de laboratorio. */
export const STANDARD_AGE_COMPLIANCE_PERCENT: Readonly<Record<number, number>> = {
  7: 60,
  14: 80,
  28: 90,
};

export interface SamplingReportDefinition {
  cylinderNumber: number;
  ageDays: number;
  kind: ConcreteReportKind;
  requiredFcPercent: number;
}

export interface TestScheduleItem {
  ageDays: number;
  kind?: ConcreteReportKind;
  requiredFcPercent?: number;
}

export const DEFAULT_TEST_SCHEDULE: TestScheduleItem[] = [
  { ageDays: 7, kind: ConcreteReportKind.ENSAYO },
  { ageDays: 14, kind: ConcreteReportKind.ENSAYO },
  { ageDays: 28, kind: ConcreteReportKind.ENSAYO },
  { ageDays: 28, kind: ConcreteReportKind.RESERVA },
];

export function buildReportsFromSchedule(schedule: TestScheduleItem[]): SamplingReportDefinition[] {
  return schedule.map((item, index) => ({
    cylinderNumber: index + 1,
    ageDays: item.ageDays,
    kind: item.kind ?? ConcreteReportKind.ENSAYO,
    requiredFcPercent: resolveRequiredFcPercent(item.ageDays, item.requiredFcPercent),
  }));
}

export function resolveRequiredFcPercent(ageDays: number, explicit?: number): number {
  if (explicit != null) {
    return explicit;
  }

  const standard = STANDARD_AGE_COMPLIANCE_PERCENT[ageDays];
  if (standard != null) {
    return standard;
  }

  throw new Error(
    `Se requiere el porcentaje de f'c para la edad de ${ageDays} días (no es una edad estándar)`,
  );
}

/** @deprecated Usar buildReportsFromSchedule(DEFAULT_TEST_SCHEDULE) */
export const DEFAULT_SAMPLING_REPORTS: SamplingReportDefinition[] =
  buildReportsFromSchedule(DEFAULT_TEST_SCHEDULE);

export interface ConcreteSamplingRecord extends ConcreteSamplingFieldDataRecord {
  id: string;
  project_id: string;
  specimen_id: string | null;
  code: string;
  report_date: Date;
  sampled_at: Date;
  element: string | null;
  design_strength: string;
  slump_cm: string | null;
  temperature_c: string | null;
  mix_design: string | null;
  notes: string | null;
  created_by: string | null;
  created_at: Date;
  updated_at: Date;
}

export interface ConcreteSamplingWithProjectRecord extends ConcreteSamplingRecord {
  project_name: string;
  project_abbreviation: string;
  company_name: string;
  client_first_name: string;
  client_last_name: string;
  technician_first_name: string | null;
  technician_last_name: string | null;
  specimen_description: string | null;
  specimen_abbreviation: string | null;
}

export interface ConcreteCompressionReportRecord {
  id: string;
  sampling_id: string;
  cylinder_number: number;
  age_days: number;
  report_kind: ConcreteReportKind;
  scheduled_test_date: Date;
  required_fc_percent: string;
  cylinder_1_strength: string | null;
  cylinder_2_strength: string | null;
  average_strength: string | null;
  compliance_percent: string | null;
  complies: boolean | null;
  tested_at: Date | null;
  status: ConcreteReportStatus;
  notes: string | null;
  tested_by: string | null;
  created_at: Date;
  updated_at: Date;
}

export interface ActiveProjectRecord {
  id: string;
  name: string;
  abbreviation: string;
  company_name: string;
}

export interface PublicCompressionReport {
  id: string;
  cylinderNumber: number;
  ageDays: number;
  kind: ConcreteReportKind;
  scheduledTestDate: string;
  requiredFcPercent: number;
  minimumRequiredStrength: number;
  minimumRequiredLoadKg: number;
  cylinder1Strength: number | null;
  cylinder2Strength: number | null;
  averageStrength: number | null;
  compliancePercent: number | null;
  complies: boolean | null;
  testedAt: string | null;
  status: ConcreteReportStatus;
  notes: string | null;
}

export interface PublicConcreteSampling {
  id: string;
  projectId: string;
  code: string;
  reportDate: string;
  sampledAt: string;
  element: string | null;
  designStrength: number;
  slumpCm: number | null;
  temperatureC: number | null;
  mixDesign: string | null;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
  project: {
    name: string;
    client: {
      companyName: string;
      firstName: string;
      lastName: string;
    };
  };
  reports: PublicCompressionReport[];
  reportSheet: SamplingReportSheet;
  slumpPhotos: PublicSlumpPhoto[];
  concreteSupplier: string | null;
  remissionNumber: string | null;
  truckNumber: string | null;
  plantDepartureAt: string | null;
  pourStartAt: string | null;
  concreteType: string | null;
  ambientTemperatureC: number | null;
  truckVolume: number | null;
  accumulatedVolume: number | null;
  responsibleEngineer: string | null;
  sampledCylindersCount: number | null;
  testLocation: string | null;
  technician: {
    id: string;
    firstName: string;
    lastName: string;
  } | null;
  specimen: {
    id: string;
    description: string;
    abbreviation: string;
  } | null;
}

export interface SamplingReportRow {
  testId: string;
  label: string;
  cylinderNumber: number;
  ageDays: number;
  kind: ConcreteReportKind;
  scheduledTestDate: string;
  requiredFcPercent: number;
  minimumRequiredStrength: number;
  minimumRequiredLoadKg: number;
  loadKg: number | null;
  strengthKgCm2: number | null;
  compliancePercent: number | null;
  complies: boolean | null;
  testedAt: string | null;
  status: ConcreteReportStatus;
}

export interface SamplingReportSheet {
  completedTests: number;
  totalTests: number;
  rows: SamplingReportRow[];
}

export interface PublicActiveProject {
  id: string;
  name: string;
  abbreviation: string;
  companyName: string;
}

export interface PendingReportRecord extends ConcreteCompressionReportRecord {
  sampling_code: string;
  sampled_at: Date;
  element: string | null;
  design_strength: string;
  project_name: string;
  company_name: string;
}

export interface PublicPendingReport {
  id: string;
  samplingId: string;
  samplingCode: string;
  sampledAt: string;
  element: string | null;
  designStrength: number;
  ageDays: number;
  kind: ConcreteReportKind;
  scheduledTestDate: string;
  status: ConcreteReportStatus;
  project: {
    name: string;
    companyName: string;
  };
}

export interface ConcreteSamplingAttachmentRecord {
  id: string;
  sampling_id: string;
  kind: ConcreteSamplingAttachmentKind;
  file_name: string;
  original_name: string;
  mime_type: string;
  size_bytes: number;
  sort_order: number;
  created_by: string | null;
  created_at: Date;
}

export interface PublicSlumpPhoto {
  id: string;
  originalName: string;
  mimeType: string;
  sizeBytes: number;
  sortOrder: number;
  createdAt: string;
}

function parseNumeric(value: string | null): number | null {
  if (value === null) return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

function formatDateOnly(value: Date): string {
  return value.toISOString().slice(0, 10);
}

export function toPublicCompressionReport(
  row: ConcreteCompressionReportRecord,
  designStrength?: number,
): PublicCompressionReport {
  const requiredFcPercent = Number(row.required_fc_percent);
  const minimumRequiredStrength =
    designStrength != null
      ? computeMinimumRequiredStrength(designStrength, requiredFcPercent)
      : 0;
  const minimumRequiredLoadKg =
    designStrength != null
      ? computeMinimumRequiredLoadKg(designStrength, requiredFcPercent)
      : 0;

  return {
    id: row.id,
    cylinderNumber: row.cylinder_number,
    ageDays: row.age_days,
    kind: row.report_kind,
    scheduledTestDate: formatDateOnly(row.scheduled_test_date),
    requiredFcPercent,
    minimumRequiredStrength,
    minimumRequiredLoadKg,
    cylinder1Strength: parseNumeric(row.cylinder_1_strength),
    cylinder2Strength: parseNumeric(row.cylinder_2_strength),
    averageStrength: parseNumeric(row.average_strength),
    compliancePercent: parseNumeric(row.compliance_percent),
    complies: row.complies,
    testedAt: row.tested_at?.toISOString() ?? null,
    status: row.status,
    notes: row.notes,
  };
}

export function buildSamplingReportSheet(
  reports: PublicCompressionReport[],
): SamplingReportSheet {
  const rows = reports.map((report) => ({
    testId: report.id,
    label: getReportLabel(report.ageDays, report.kind, report.cylinderNumber),
    cylinderNumber: report.cylinderNumber,
    ageDays: report.ageDays,
    kind: report.kind,
    scheduledTestDate: report.scheduledTestDate,
    requiredFcPercent: report.requiredFcPercent,
    minimumRequiredStrength: report.minimumRequiredStrength,
    minimumRequiredLoadKg: report.minimumRequiredLoadKg,
    loadKg:
      report.status === ConcreteReportStatus.COMPLETADO ? report.cylinder1Strength : null,
    strengthKgCm2:
      report.status === ConcreteReportStatus.COMPLETADO ? report.averageStrength : null,
    compliancePercent:
      report.status === ConcreteReportStatus.COMPLETADO ? report.compliancePercent : null,
    complies: report.status === ConcreteReportStatus.COMPLETADO ? report.complies : null,
    testedAt: report.testedAt,
    status: report.status,
  }));

  const completedTests = rows.filter(
    (row) => row.status === ConcreteReportStatus.COMPLETADO,
  ).length;

  return {
    completedTests,
    totalTests: rows.length,
    rows,
  };
}

export function toPublicSlumpPhoto(row: ConcreteSamplingAttachmentRecord): PublicSlumpPhoto {
  return {
    id: row.id,
    originalName: row.original_name,
    mimeType: row.mime_type,
    sizeBytes: row.size_bytes,
    sortOrder: row.sort_order,
    createdAt: row.created_at.toISOString(),
  };
}

export function toPublicConcreteSampling(
  row: ConcreteSamplingWithProjectRecord,
  reports: ConcreteCompressionReportRecord[],
  slumpPhotos: ConcreteSamplingAttachmentRecord[] = [],
): PublicConcreteSampling {
  const publicReports = reports
    .map((report) => toPublicCompressionReport(report, Number(row.design_strength)))
    .sort((a, b) => a.cylinderNumber - b.cylinderNumber);

  const technician =
    row.created_by && row.technician_first_name
      ? {
          id: row.created_by,
          firstName: row.technician_first_name,
          lastName: row.technician_last_name ?? '',
        }
      : null;

  return {
    id: row.id,
    projectId: row.project_id,
    code: row.code,
    reportDate: formatDateOnly(row.report_date),
    sampledAt: row.sampled_at.toISOString(),
    element: row.element,
    designStrength: Number(row.design_strength),
    slumpCm: parseNumeric(row.slump_cm),
    temperatureC: parseNumeric(row.temperature_c),
    mixDesign: row.mix_design,
    notes: row.notes,
    createdAt: row.created_at.toISOString(),
    updatedAt: row.updated_at.toISOString(),
    project: {
      name: row.project_name,
      client: {
        companyName: row.company_name,
        firstName: row.client_first_name,
        lastName: row.client_last_name,
      },
    },
    reports: publicReports,
    reportSheet: buildSamplingReportSheet(publicReports),
    slumpPhotos: slumpPhotos.map(toPublicSlumpPhoto),
    technician,
    specimen:
      row.specimen_id && row.specimen_abbreviation
        ? {
            id: row.specimen_id,
            description: row.specimen_description ?? row.specimen_abbreviation,
            abbreviation: row.specimen_abbreviation,
          }
        : null,
    ...toPublicFieldData(row),
  };
}

export function toPublicActiveProject(row: ActiveProjectRecord): PublicActiveProject {
  return {
    id: row.id,
    name: row.name,
    abbreviation: row.abbreviation,
    companyName: row.company_name,
  };
}

export function toPublicPendingReport(row: PendingReportRecord): PublicPendingReport {
  return {
    id: row.id,
    samplingId: row.sampling_id,
    samplingCode: row.sampling_code,
    sampledAt: row.sampled_at.toISOString(),
    element: row.element,
    designStrength: Number(row.design_strength),
    ageDays: row.age_days,
    kind: row.report_kind,
    scheduledTestDate: formatDateOnly(row.scheduled_test_date),
    status: row.status,
    project: {
      name: row.project_name,
      companyName: row.company_name,
    },
  };
}

export function computeScheduledTestDate(sampledAt: Date, ageDays: number): string {
  const base = new Date(sampledAt);
  base.setUTCHours(0, 0, 0, 0);
  base.setUTCDate(base.getUTCDate() + ageDays);
  return base.toISOString().slice(0, 10);
}

export function computeMinimumRequiredStrength(
  designStrength: number,
  requiredFcPercent: number,
): number {
  return Math.round(designStrength * (requiredFcPercent / 100) * 100) / 100;
}

export function computeMinimumRequiredLoadKg(
  designStrength: number,
  requiredFcPercent: number,
): number {
  return (
    Math.round(
      designStrength * (requiredFcPercent / 100) * CYLINDER_AREA_CM2 * 100,
    ) / 100
  );
}

export function computeLoadKgToStrength(loadKg: number): number {
  return Math.round((loadKg / CYLINDER_AREA_CM2) * 100) / 100;
}

export function computeReportMetrics(
  loadKg: number,
  designStrength: number,
  requiredFcPercent: number,
): {
  averageStrength: number;
  compliancePercent: number;
  complies: boolean;
  minimumRequiredStrength: number;
  minimumRequiredLoadKg: number;
} {
  const averageStrength = computeLoadKgToStrength(loadKg);
  const compliancePercent = Math.round((averageStrength / designStrength) * 10000) / 100;
  const minimumRequiredStrength = computeMinimumRequiredStrength(designStrength, requiredFcPercent);
  const minimumRequiredLoadKg = computeMinimumRequiredLoadKg(designStrength, requiredFcPercent);
  return {
    averageStrength,
    compliancePercent,
    complies: loadKg >= minimumRequiredLoadKg,
    minimumRequiredStrength,
    minimumRequiredLoadKg,
  };
}

export function getReportLabel(
  ageDays: number,
  kind: ConcreteReportKind,
  cylinderNumber?: number,
): string {
  const ageLabel =
    kind === ConcreteReportKind.RESERVA ? `${ageDays} días (testigo)` : `${ageDays} días`;
  if (cylinderNumber != null) {
    return `Cilindro ${cylinderNumber} — ${ageLabel}`;
  }
  return ageLabel;
}
