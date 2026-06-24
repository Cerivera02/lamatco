export interface Specimen {
  id: string;
  description: string;
  abbreviation: string;
  sortOrder: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateSpecimenPayload {
  description: string;
  abbreviation: string;
  sortOrder?: number;
  isActive?: boolean;
}

export interface UpdateSpecimenPayload {
  description?: string;
  abbreviation?: string;
  sortOrder?: number;
  isActive?: boolean;
}

export interface SpecimensListParams {
  page?: number;
  limit?: number;
  includeInactive?: boolean;
}
