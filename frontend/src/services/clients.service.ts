import { apiRequest } from './http';
import type { Client, CreateClientPayload, UpdateClientPayload } from '@/shared/types/client';
import type { PaginatedResponse, PaginationParams } from '@/shared/types/pagination';
import { buildPaginationQuery } from '@/shared/types/pagination';

export const clientsService = {
  getAll(params: PaginationParams = {}): Promise<PaginatedResponse<Client>> {
    return apiRequest<PaginatedResponse<Client>>(`/clients?${buildPaginationQuery(params)}`);
  },

  getById(id: string): Promise<Client> {
    return apiRequest<Client>(`/clients/${id}`);
  },

  create(payload: CreateClientPayload): Promise<Client> {
    return apiRequest<Client>('/clients', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  update(id: string, payload: UpdateClientPayload): Promise<Client> {
    return apiRequest<Client>(`/clients/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });
  },
};
