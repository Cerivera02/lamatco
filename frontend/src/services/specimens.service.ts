import { apiRequest } from './http';
import type {
  CreateSpecimenPayload,
  Specimen,
  SpecimensListParams,
  UpdateSpecimenPayload,
} from '@/shared/types/specimen';
import type { PaginatedResponse } from '@/shared/types/pagination';
import { buildPaginationQuery } from '@/shared/types/pagination';

function buildSpecimensQuery(params: SpecimensListParams = {}): string {
  const base = buildPaginationQuery(params);
  if (params.includeInactive === false) {
    return `${base}&includeInactive=false`;
  }
  return base;
}

export const specimensService = {
  getAll(params: SpecimensListParams = {}): Promise<PaginatedResponse<Specimen>> {
    return apiRequest<PaginatedResponse<Specimen>>(`/specimens?${buildSpecimensQuery(params)}`);
  },

  getActive(): Promise<Specimen[]> {
    return apiRequest<Specimen[]>('/specimens/active');
  },

  create(payload: CreateSpecimenPayload): Promise<Specimen> {
    return apiRequest<Specimen>('/specimens', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  update(id: string, payload: UpdateSpecimenPayload): Promise<Specimen> {
    return apiRequest<Specimen>(`/specimens/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });
  },

  delete(id: string): Promise<void> {
    return apiRequest<void>(`/specimens/${id}`, {
      method: 'DELETE',
    });
  },
};
