export interface SpecimenRecord {
  id: string;
  description: string;
  abbreviation: string;
  sort_order: number;
  is_active: boolean;
  created_at: Date;
  updated_at: Date;
}

export interface PublicSpecimen {
  id: string;
  description: string;
  abbreviation: string;
  sortOrder: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export function normalizeAbbreviation(value: string): string {
  return value.trim().toUpperCase();
}

export function toPublicSpecimen(row: SpecimenRecord): PublicSpecimen {
  return {
    id: row.id,
    description: row.description,
    abbreviation: row.abbreviation,
    sortOrder: row.sort_order,
    isActive: row.is_active,
    createdAt: row.created_at.toISOString(),
    updatedAt: row.updated_at.toISOString(),
  };
}
