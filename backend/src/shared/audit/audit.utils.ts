import { UserRole } from '../types';
import type { AuditFieldChange } from './audit.types';

const ROLE_LABELS: Record<UserRole, string> = {
  [UserRole.ADMINISTRADOR]: 'Administrador',
  [UserRole.TECNICO]: 'Técnico',
  [UserRole.CLIENTE]: 'Cliente',
};

export function formatAuditValue(value: unknown): string | null {
  if (value === null || value === undefined || value === '') return null;
  if (typeof value === 'boolean') return value ? 'Sí' : 'No';
  if (value instanceof Date) return value.toISOString();
  if (typeof value === 'number') return Number.isFinite(value) ? String(value) : null;
  if (typeof value === 'string') return value;
  if (Array.isArray(value)) return value.length > 0 ? value.join(', ') : null;
  return String(value);
}

export function buildFieldChanges<T extends Record<string, unknown>>(
  before: Partial<T>,
  after: Partial<T>,
  labels: Record<string, string>,
  options?: { ignoreKeys?: string[] },
): AuditFieldChange[] {
  const ignore = new Set(options?.ignoreKeys ?? []);
  const keys = new Set([...Object.keys(before), ...Object.keys(after)]);
  const changes: AuditFieldChange[] = [];

  for (const field of keys) {
    if (ignore.has(field)) continue;

    const beforeValue = formatAuditValue(before[field]);
    const afterValue = formatAuditValue(after[field]);

    if (beforeValue === afterValue) continue;

    changes.push({
      field,
      label: labels[field] ?? field,
      before: beforeValue,
      after: afterValue,
    });
  }

  return changes;
}

export function roleAuditLabel(role: UserRole | string | null | undefined): string | null {
  if (!role) return null;
  return ROLE_LABELS[role as UserRole] ?? String(role);
}
