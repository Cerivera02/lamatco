export enum ConcreteReportStatus {
  PENDIENTE = 'pendiente',
  COMPLETADO = 'completado',
}

export enum ConcreteReportKind {
  ENSAYO = 'ensayo',
  RESERVA = 'reserva',
}

export const EMPTY_REPORT_VALUE = '---';

export { CYLINDER_AREA_CM2 } from '@/config/concrete';
import { CYLINDER_AREA_CM2 } from '@/config/concrete';

export const STANDARD_AGE_COMPLIANCE_PERCENT: Readonly<Record<number, number>> = {
  7: 60,
  14: 80,
  28: 90,
};

export interface CompressionReport {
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

export interface SamplingTechnician {
  id: string;
  firstName: string;
  lastName: string;
}

export interface TestScheduleItem {
  ageDays: number;
  kind?: ConcreteReportKind;
  requiredFcPercent?: number;
}

export const MAX_SAMPLING_CYLINDERS = 20;

export interface CylinderScheduleFormItem {
  ageDays: string;
  isWitness: boolean;
  requiredFcPercent: string;
}

export const DEFAULT_CYLINDER_SCHEDULE_FORM: CylinderScheduleFormItem[] = [
  { ageDays: '7', isWitness: false, requiredFcPercent: '60' },
  { ageDays: '14', isWitness: false, requiredFcPercent: '80' },
  { ageDays: '28', isWitness: true, requiredFcPercent: '90' },
];

export function createDefaultCylinderScheduleForm(): CylinderScheduleFormItem[] {
  return DEFAULT_CYLINDER_SCHEDULE_FORM.map((item) => ({ ...item }));
}

/** Cilindros físicos levantados: el renglón con testigo cuenta como 2. */
export function countSampledCylinders(items: CylinderScheduleFormItem[]): number {
  return items.reduce((total, item) => total + (item.isWitness ? 2 : 1), 0);
}

export function defaultRequiredFcPercentForAge(ageDays: number): string {
  const standard = STANDARD_AGE_COMPLIANCE_PERCENT[ageDays];
  return standard != null ? String(standard) : '';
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

export function evaluateCompressionCompliance(
  loadKg: number,
  designStrength: number,
  requiredFcPercent: number,
): boolean {
  return loadKg >= computeMinimumRequiredLoadKg(designStrength, requiredFcPercent);
}

export function cylinderScheduleFormToTestSchedule(
  items: CylinderScheduleFormItem[],
): TestScheduleItem[] {
  const schedule: TestScheduleItem[] = [];

  for (const item of items) {
    const ageDays = Number(item.ageDays);
    const requiredFcPercent = Number(
      item.requiredFcPercent || defaultRequiredFcPercentForAge(ageDays),
    );

    if (item.isWitness) {
      schedule.push({ ageDays, kind: ConcreteReportKind.ENSAYO, requiredFcPercent });
      schedule.push({ ageDays, kind: ConcreteReportKind.RESERVA, requiredFcPercent });
    } else {
      schedule.push({ ageDays, kind: ConcreteReportKind.ENSAYO, requiredFcPercent });
    }
  }

  return schedule;
}

export const DEFAULT_TEST_SCHEDULE: TestScheduleItem[] = cylinderScheduleFormToTestSchedule(
  DEFAULT_CYLINDER_SCHEDULE_FORM,
);

export interface ConcreteSamplingFieldData {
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
}

export interface ConcreteSampling extends ConcreteSamplingFieldData {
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
  reports: CompressionReport[];
  reportSheet: SamplingReportSheet;
  slumpPhotos: SlumpPhoto[];
  technician: SamplingTechnician | null;
  specimen: {
    id: string;
    description: string;
    abbreviation: string;
  } | null;
}

export interface SlumpPhoto {
  id: string;
  originalName: string;
  mimeType: string;
  sizeBytes: number;
  sortOrder: number;
  createdAt: string;
}

export const MAX_SLUMP_PHOTOS = 10;

export interface ActiveProjectOption {
  id: string;
  name: string;
  abbreviation: string;
  companyName: string;
}

export interface PendingReport {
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

export interface CreateConcreteSamplingPayload {
  projectId: string;
  specimenId: string;
  sampledAt: string;
  element?: string;
  designStrength: number;
  slumpCm?: number | null;
  temperatureC?: number | null;
  mixDesign?: string;
  notes?: string;
  concreteSupplier?: string | null;
  remissionNumber?: string | null;
  truckNumber?: string | null;
  plantDepartureAt?: string | null;
  pourStartAt?: string | null;
  concreteType?: string | null;
  ambientTemperatureC?: number | null;
  truckVolume?: number | null;
  accumulatedVolume?: number | null;
  responsibleEngineer?: string | null;
  sampledCylindersCount?: number | null;
  testLocation?: string | null;
  testSchedule: TestScheduleItem[];
}

export interface CompleteCompressionReportPayload {
  cylinder1Strength: number;
  testedAt?: string;
  notes?: string;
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

export function getReportColumnLabel(ageDays: number, kind: ConcreteReportKind): string {
  if (kind === ConcreteReportKind.RESERVA) {
    return 'Testigo';
  }
  return `${ageDays} días`;
}

export function formatReportLoadKg(value: number | null | undefined): string {
  if (value == null) return EMPTY_REPORT_VALUE;
  return `${Math.round(value).toLocaleString('es-MX')} kg`;
}

export function formatReportStrength(value: number | null | undefined): string {
  if (value == null) return EMPTY_REPORT_VALUE;
  return `${value.toFixed(2)} kg/cm²`;
}

export function formatReportCompliance(value: number | null | undefined): string {
  if (value == null) return EMPTY_REPORT_VALUE;
  return `${value.toFixed(1)}%`;
}

export function formatReportComplianceResult(complies: boolean | null | undefined): string {
  if (complies == null) return EMPTY_REPORT_VALUE;
  return complies ? 'Pasa' : 'No pasa';
}

export function findReportRowValue(
  sheet: SamplingReportSheet,
  ageDays: number,
  kind: ConcreteReportKind = ConcreteReportKind.ENSAYO,
): string {
  const row = sheet.rows.find((item) => item.ageDays === ageDays && item.kind === kind);
  return formatReportLoadKg(row?.loadKg);
}

export function findCompressionReport(
  sampling: ConcreteSampling,
  testId: string,
): CompressionReport | undefined {
  return sampling.reports.find((report) => report.id === testId);
}

export const DEFAULT_REPORTS_DESCRIPTION =
  'Plantilla estándar: 7 días (60% f\'c), 14 días (80%), 28 días + testigo (90%). En edades distintas indica el % requerido de f\'c.';
