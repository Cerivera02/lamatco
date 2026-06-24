import { UserRole, TechnicianSpecialty } from '../../shared/types';

export interface UserRecord {
  id: string;
  email: string;
  password_hash: string;
  first_name: string;
  last_name: string;
  role: UserRole;
  technician_specialties: TechnicianSpecialty[];
  is_active: boolean;
  must_change_password: boolean;
  created_at: Date;
  updated_at: Date;
}

export interface PublicUser {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: UserRole;
  technicianSpecialties: TechnicianSpecialty[];
  isActive: boolean;
  mustChangePassword: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export function parseTechnicianSpecialties(value: unknown): TechnicianSpecialty[] {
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

export function toPublicUser(user: UserRecord): PublicUser {
  return {
    id: user.id,
    email: user.email,
    firstName: user.first_name,
    lastName: user.last_name,
    role: user.role,
    technicianSpecialties: parseTechnicianSpecialties(user.technician_specialties),
    isActive: user.is_active,
    mustChangePassword: user.must_change_password,
    createdAt: user.created_at,
    updatedAt: user.updated_at,
  };
}
