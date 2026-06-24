import { apiRequest } from './http';
import type { User } from '@/shared/types/auth';
import { UserRole, type TechnicianSpecialty } from '@/shared/types/auth';
import type {
  CreateUserPayload,
  ResetUserPasswordPayload,
  UpdateUserPayload,
  UsersListParams,
} from '@/shared/types/user';
import type { PaginatedResponse } from '@/shared/types/pagination';
import { buildPaginationQuery } from '@/shared/types/pagination';

export const usersService = {
  getAll(params: UsersListParams = {}): Promise<PaginatedResponse<User>> {
    const query = buildPaginationQuery(params);
    const roleQuery = params.role ? `&role=${encodeURIComponent(params.role)}` : '';
    return apiRequest<PaginatedResponse<User>>(`/users?${query}${roleQuery}`);
  },

  getById(id: string): Promise<User> {
    return apiRequest<User>(`/users/${id}`);
  },

  create(payload: CreateUserPayload): Promise<User> {
    return apiRequest<User>('/users', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  createTechnician(
    payload: Omit<CreateUserPayload, 'role'> & { technicianSpecialties: TechnicianSpecialty[] },
  ): Promise<User> {
    return this.create({
      ...payload,
      role: UserRole.TECNICO,
    });
  },

  update(id: string, payload: UpdateUserPayload): Promise<User> {
    return apiRequest<User>(`/users/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });
  },

  resetPassword(id: string, payload: ResetUserPasswordPayload): Promise<User> {
    return apiRequest<User>(`/users/${id}/reset-password`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });
  },
};
