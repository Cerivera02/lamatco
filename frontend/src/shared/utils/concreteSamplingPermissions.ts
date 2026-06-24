import {
  TechnicianSpecialty,
  UserRole,
  normalizeTechnicianSpecialties,
  type User,
} from '@/shared/types/auth';

function getTechnicianSpecialties(user: User): TechnicianSpecialty[] {
  return normalizeTechnicianSpecialties(user.technicianSpecialties);
}

export function canAccessConcreteSamplings(user: User): boolean {
  return user.role === UserRole.ADMINISTRADOR || user.role === UserRole.TECNICO;
}

export function canCreateConcreteSampling(user: User): boolean {
  if (user.role === UserRole.ADMINISTRADOR) return true;
  if (user.role !== UserRole.TECNICO) return false;
  return getTechnicianSpecialties(user).includes(TechnicianSpecialty.CAMPO);
}

export function canCompleteCompressionReport(user: User): boolean {
  if (user.role === UserRole.ADMINISTRADOR) return true;
  if (user.role !== UserRole.TECNICO) return false;
  return getTechnicianSpecialties(user).includes(TechnicianSpecialty.LABORATORIO);
}
