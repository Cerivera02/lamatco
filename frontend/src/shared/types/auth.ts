export enum UserRole {
  ADMINISTRADOR = 'administrador',
  TECNICO = 'tecnico',
  CLIENTE = 'cliente',
}

export enum TechnicianSpecialty {
  CAMPO = 'campo',
  LABORATORIO = 'laboratorio',
}

export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: UserRole;
  technicianSpecialties: TechnicianSpecialty[];
  isActive: boolean;
  mustChangePassword: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
  expiresIn: string;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface ChangePasswordPayload {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

export interface LoginResponse {
  user: User;
  tokens: AuthTokens;
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  message?: string;
  data?: T;
  errors?: Record<string, string[]>;
}

export const ROLE_LABELS: Record<UserRole, string> = {
  [UserRole.ADMINISTRADOR]: 'Administrador',
  [UserRole.TECNICO]: 'Técnico',
  [UserRole.CLIENTE]: 'Cliente',
};

export const TECHNICIAN_SPECIALTY_LABELS: Record<TechnicianSpecialty, string> = {
  [TechnicianSpecialty.CAMPO]: 'Técnico de campo',
  [TechnicianSpecialty.LABORATORIO]: 'Técnico de laboratorio',
};

export function normalizeTechnicianSpecialties(value: unknown): TechnicianSpecialty[] {
  if (!value) return [];

  if (Array.isArray(value)) {
    return value.filter(
      (item): item is TechnicianSpecialty =>
        item === TechnicianSpecialty.CAMPO || item === TechnicianSpecialty.LABORATORIO,
    );
  }

  if (typeof value === 'string') {
    const inner = value.trim().replace(/^\{|\}$/g, '');
    if (!inner) return [];

    return inner
      .split(',')
      .map((item) => item.trim().replace(/^"|"$/g, ''))
      .filter(
        (item): item is TechnicianSpecialty =>
          item === TechnicianSpecialty.CAMPO || item === TechnicianSpecialty.LABORATORIO,
      );
  }

  return [];
}

export function formatTechnicianSpecialties(
  specialties: TechnicianSpecialty[] | unknown,
): string {
  const normalized = normalizeTechnicianSpecialties(specialties);
  if (!normalized.length) return '—';
  return normalized.map((specialty) => TECHNICIAN_SPECIALTY_LABELS[specialty]).join(' · ');
}
