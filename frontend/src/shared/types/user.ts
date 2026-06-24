import type { TechnicianSpecialty, UserRole } from '@/shared/types/auth';

export type AdminCreatableRole = UserRole.ADMINISTRADOR | UserRole.TECNICO;

export interface CreateUserPayload {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  role: AdminCreatableRole;
  technicianSpecialties?: TechnicianSpecialty[];
}

export interface UpdateUserPayload {
  firstName?: string;
  lastName?: string;
  isActive?: boolean;
  technicianSpecialties?: TechnicianSpecialty[];
}

export interface ResetUserPasswordPayload {
  password: string;
}

export interface UsersListParams {
  page?: number;
  limit?: number;
  role?: UserRole;
}
