import type { Request } from 'express';
import type { AuthenticatedUser, UserRole } from '../types';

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

export interface AuditRequestContext {
  actor: AuthenticatedUser;
  actorName?: string;
  ipAddress?: string;
  userAgent?: string;
}

export interface RecordAuditInput {
  actor?: AuthenticatedUser | null;
  actorName?: string;
  action: AuditAction;
  entityType: AuditEntityType;
  entityId?: string | null;
  entityLabel: string;
  summary: string;
  details?: AuditDetails;
  ipAddress?: string;
  userAgent?: string;
}

export interface AuditActorInfo {
  id: string | null;
  email: string | null;
  name: string | null;
  role: UserRole | null;
}

export function auditContextFromRequest(req: Request): AuditRequestContext {
  return {
    actor: req.user!,
    ipAddress: normalizeIp(req.ip),
    userAgent: typeof req.headers['user-agent'] === 'string' ? req.headers['user-agent'] : undefined,
  };
}

function normalizeIp(value?: string): string | undefined {
  if (!value) return undefined;
  return value.replace(/^::ffff:/, '');
}
