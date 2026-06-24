import { apiRequest } from './http';
import type {
  AvailableClient,
  CreateProjectPayload,
  Project,
  UpdateProjectPayload,
} from '@/shared/types/project';
import type { PaginatedResponse, PaginationParams } from '@/shared/types/pagination';
import { buildPaginationQuery } from '@/shared/types/pagination';

export const projectsService = {
  getAll(params: PaginationParams = {}): Promise<PaginatedResponse<Project>> {
    return apiRequest<PaginatedResponse<Project>>(`/projects?${buildPaginationQuery(params)}`);
  },

  getActiveClients(): Promise<AvailableClient[]> {
    return apiRequest<AvailableClient[]>('/projects/active-clients');
  },

  getById(id: string): Promise<Project> {
    return apiRequest<Project>(`/projects/${id}`);
  },

  create(payload: CreateProjectPayload): Promise<Project> {
    return apiRequest<Project>('/projects', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  update(id: string, payload: UpdateProjectPayload): Promise<Project> {
    return apiRequest<Project>(`/projects/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });
  },
};
