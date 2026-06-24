import type { UserRole } from './auth';

export enum AuditAction {
  LOGIN = 'login',
  LOGOUT = 'logout',
  CHANGE_PASSWORD = 'change_password',
  USER_CREATE = 'user_create',
  USER_UPDATE = 'user_update',
  USER_RESET_PASSWORD = 'user_reset_password',
  CLIENT_CREATE = 'client_create',
  CLIENT_UPDATE = 'client_update',
  PROJECT_CREATE = 'project_create',
  PROJECT_UPDATE = 'project_update',
  CONCRETE_SAMPLING_CREATE = 'concrete_sampling_create',
  CONCRETE_SAMPLING_UPDATE = 'concrete_sampling_update',
  CONCRETE_SAMPLING_DELETE = 'concrete_sampling_delete',
  COMPRESSION_REPORT_COMPLETE = 'compression_report_complete',
  SLUMP_PHOTOS_UPLOAD = 'slump_photos_upload',
}

export enum AuditEntityType {
  SESSION = 'session',
  USER = 'user',
  CLIENT = 'client',
  PROJECT = 'project',
  CONCRETE_SAMPLING = 'concrete_sampling',
  COMPRESSION_REPORT = 'compression_report',
}

export interface AuditFieldChange {
  field: string;
  label: string;
  before: string | null;
  after: string | null;
}

export interface AuditDetails {
  changes?: AuditFieldChange[];
  context?: Record<string, string | number | boolean | null>;
}

export interface AuditActor {
  id: string | null;
  email: string | null;
  name: string | null;
  role: UserRole | null;
}

export interface AuditLog {
  id: string;
  createdAt: string;
  actor: AuditActor;
  action: AuditAction;
  entityType: AuditEntityType;
  entityId: string | null;
  entityLabel: string;
  summary: string;
  details: AuditDetails;
  ipAddress: string | null;
  userAgent: string | null;
}

export const AUDIT_ACTION_LABELS: Record<AuditAction, string> = {
  [AuditAction.LOGIN]: 'Inicio de sesión',
  [AuditAction.LOGOUT]: 'Cierre de sesión',
  [AuditAction.CHANGE_PASSWORD]: 'Cambio de contraseña',
  [AuditAction.USER_CREATE]: 'Usuario creado',
  [AuditAction.USER_UPDATE]: 'Usuario actualizado',
  [AuditAction.USER_RESET_PASSWORD]: 'Contraseña restablecida',
  [AuditAction.CLIENT_CREATE]: 'Cliente registrado',
  [AuditAction.CLIENT_UPDATE]: 'Cliente actualizado',
  [AuditAction.PROJECT_CREATE]: 'Proyecto creado',
  [AuditAction.PROJECT_UPDATE]: 'Proyecto actualizado',
  [AuditAction.CONCRETE_SAMPLING_CREATE]: 'Muestreo registrado',
  [AuditAction.CONCRETE_SAMPLING_UPDATE]: 'Muestreo actualizado',
  [AuditAction.CONCRETE_SAMPLING_DELETE]: 'Muestreo eliminado',
  [AuditAction.COMPRESSION_REPORT_COMPLETE]: 'Ensayo de compresión',
  [AuditAction.SLUMP_PHOTOS_UPLOAD]: 'Fotos de revenimiento',
};

export const AUDIT_ENTITY_LABELS: Record<AuditEntityType, string> = {
  [AuditEntityType.SESSION]: 'Sesión',
  [AuditEntityType.USER]: 'Usuario',
  [AuditEntityType.CLIENT]: 'Cliente',
  [AuditEntityType.PROJECT]: 'Proyecto',
  [AuditEntityType.CONCRETE_SAMPLING]: 'Muestreo de concreto',
  [AuditEntityType.COMPRESSION_REPORT]: 'Ensayo de compresión',
};

export interface AuditLogsListParams {
  page?: number;
  limit?: number;
  action?: AuditAction;
  entityType?: AuditEntityType;
  samplingId?: string;
  search?: string;
  fromDate?: string;
  toDate?: string;
}
