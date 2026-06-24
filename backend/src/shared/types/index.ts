export enum UserRole {
  ADMINISTRADOR = 'administrador',
  TECNICO = 'tecnico',
  CLIENTE = 'cliente',
}

export enum TechnicianSpecialty {
  CAMPO = 'campo',
  LABORATORIO = 'laboratorio',
}

export interface JwtPayload {
  sub: string;
  email: string;
  role: UserRole;
}

export interface AuthenticatedUser {
  id: string;
  email: string;
  role: UserRole;
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  message?: string;
  data?: T;
  errors?: Record<string, string[]>;
}
