import {
  AuditAction,
  AuditActorInfo,
  AuditDetails,
  AuditEntityType,
} from '../../shared/audit/audit.types';
import { UserRole } from '../../shared/types';

export interface AuditLogRecord {
  id: string;
  created_at: Date;
  actor_id: string | null;
  actor_email: string | null;
  actor_name: string | null;
  actor_role: UserRole | null;
  action: string;
  entity_type: string;
  entity_id: string | null;
  entity_label: string;
  summary: string;
  details: AuditDetails;
  ip_address: string | null;
  user_agent: string | null;
}

export interface PublicAuditLog {
  id: string;
  createdAt: string;
  actor: AuditActorInfo;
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
  [AuditAction.COMPRESSION_REPORT_COMPLETE]: 'Ensayo de compresión registrado',
  [AuditAction.SLUMP_PHOTOS_UPLOAD]: 'Fotos de revenimiento subidas',
};

export const AUDIT_ENTITY_LABELS: Record<AuditEntityType, string> = {
  [AuditEntityType.SESSION]: 'Sesión',
  [AuditEntityType.USER]: 'Usuario',
  [AuditEntityType.CLIENT]: 'Cliente',
  [AuditEntityType.PROJECT]: 'Proyecto',
  [AuditEntityType.CONCRETE_SAMPLING]: 'Muestreo de concreto',
  [AuditEntityType.COMPRESSION_REPORT]: 'Ensayo de compresión',
};

export function toPublicAuditLog(row: AuditLogRecord): PublicAuditLog {
  return {
    id: row.id,
    createdAt: row.created_at.toISOString(),
    actor: {
      id: row.actor_id,
      email: row.actor_email,
      name: row.actor_name,
      role: row.actor_role,
    },
    action: row.action as AuditAction,
    entityType: row.entity_type as AuditEntityType,
    entityId: row.entity_id,
    entityLabel: row.entity_label,
    summary: row.summary,
    details: row.details ?? {},
    ipAddress: row.ip_address,
    userAgent: row.user_agent,
  };
}
