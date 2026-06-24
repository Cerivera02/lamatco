export interface ConcreteSamplingFieldData {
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
}

export interface ConcreteSamplingFieldDataRecord {
  concrete_supplier: string | null;
  remission_number: string | null;
  truck_number: string | null;
  plant_departure_at: Date | null;
  pour_start_at: Date | null;
  concrete_type: string | null;
  ambient_temperature_c: string | null;
  truck_volume: string | null;
  accumulated_volume: string | null;
  responsible_engineer: string | null;
  sampled_cylinders_count: number | null;
  test_location: string | null;
}

export interface PublicConcreteSamplingFieldData {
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

function parseNumeric(value: string | null): number | null {
  if (value === null) return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

export function mapFieldDataInput(input: ConcreteSamplingFieldData) {
  return {
    concreteSupplier: input.concreteSupplier ?? null,
    remissionNumber: input.remissionNumber ?? null,
    truckNumber: input.truckNumber ?? null,
    plantDepartureAt: input.plantDepartureAt ? new Date(input.plantDepartureAt) : null,
    pourStartAt: input.pourStartAt ? new Date(input.pourStartAt) : null,
    concreteType: input.concreteType ?? null,
    ambientTemperatureC: input.ambientTemperatureC ?? null,
    truckVolume: input.truckVolume ?? null,
    accumulatedVolume: input.accumulatedVolume ?? null,
    responsibleEngineer: input.responsibleEngineer ?? null,
    sampledCylindersCount: input.sampledCylindersCount ?? null,
    testLocation: input.testLocation ?? null,
  };
}

export function toPublicFieldData(
  row: ConcreteSamplingFieldDataRecord,
): PublicConcreteSamplingFieldData {
  return {
    concreteSupplier: row.concrete_supplier,
    remissionNumber: row.remission_number,
    truckNumber: row.truck_number,
    plantDepartureAt: row.plant_departure_at?.toISOString() ?? null,
    pourStartAt: row.pour_start_at?.toISOString() ?? null,
    concreteType: row.concrete_type,
    ambientTemperatureC: parseNumeric(row.ambient_temperature_c),
    truckVolume: parseNumeric(row.truck_volume),
    accumulatedVolume: parseNumeric(row.accumulated_volume),
    responsibleEngineer: row.responsible_engineer,
    sampledCylindersCount: row.sampled_cylinders_count,
    testLocation: row.test_location,
  };
}

export const FIELD_DATA_SELECT = `
  cs.concrete_supplier,
  cs.remission_number,
  cs.truck_number,
  cs.plant_departure_at,
  cs.pour_start_at,
  cs.concrete_type,
  cs.ambient_temperature_c,
  cs.truck_volume,
  cs.accumulated_volume,
  cs.responsible_engineer,
  cs.sampled_cylinders_count,
  cs.test_location
`;
