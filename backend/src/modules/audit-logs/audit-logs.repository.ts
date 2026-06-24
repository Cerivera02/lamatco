import { pool } from '../../config/database';
import type { AuditDetails } from '../../shared/audit/audit.types';
import { SOFT_DELETE_FILTER } from '../../shared/constants/soft-delete';
import { UserRole } from '../../shared/types';
import type { AuditLogRecord } from './audit-logs.types';

interface AuditLogFilters {
  action?: string;
  entityType?: string;
  actorId?: string;
  samplingId?: string;
  search?: string;
  fromDate?: string;
  toDate?: string;
}

function buildAuditLogWhereClause(filters: AuditLogFilters): {
  clause: string;
  params: unknown[];
} {
  const conditions: string[] = [];
  const params: unknown[] = [];
  let paramIndex = 1;

  if (filters.action) {
    conditions.push(`action = $${paramIndex++}`);
    params.push(filters.action);
  }

  if (filters.entityType) {
    conditions.push(`entity_type = $${paramIndex++}`);
    params.push(filters.entityType);
  }

  if (filters.actorId) {
    conditions.push(`actor_id = $${paramIndex++}`);
    params.push(filters.actorId);
  }

  if (filters.samplingId) {
    conditions.push(
      `(
        (entity_type = 'concrete_sampling' AND entity_id = $${paramIndex})
        OR (
          entity_type = 'compression_report'
          AND entity_id IN (
            SELECT id
            FROM concrete_compression_reports
            WHERE sampling_id = $${paramIndex}
              AND ${SOFT_DELETE_FILTER}
          )
        )
      )`,
    );
    params.push(filters.samplingId);
    paramIndex += 1;
  }

  if (filters.fromDate) {
    conditions.push(`created_at >= $${paramIndex++}::date`);
    params.push(filters.fromDate);
  }

  if (filters.toDate) {
    conditions.push(`created_at < ($${paramIndex++}::date + INTERVAL '1 day')`);
    params.push(filters.toDate);
  }

  if (filters.search?.trim()) {
    const search = `%${filters.search.trim()}%`;
    conditions.push(
      `(summary ILIKE $${paramIndex} OR entity_label ILIKE $${paramIndex} OR actor_name ILIKE $${paramIndex} OR actor_email ILIKE $${paramIndex})`,
    );
    params.push(search);
    paramIndex += 1;
  }

  const clause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  return { clause, params };
}

const AUDIT_SELECT = `
  id,
  created_at,
  actor_id,
  actor_email,
  actor_name,
  actor_role,
  action,
  entity_type,
  entity_id,
  entity_label,
  summary,
  details,
  ip_address,
  user_agent
`;

export class AuditLogsRepository {
  async insert(data: {
    actorId?: string | null;
    actorEmail?: string | null;
    actorName?: string | null;
    actorRole?: UserRole | null;
    action: string;
    entityType: string;
    entityId?: string | null;
    entityLabel: string;
    summary: string;
    details?: AuditDetails;
    ipAddress?: string | null;
    userAgent?: string | null;
  }): Promise<string> {
    const result = await pool.query<{ id: string }>(
      `INSERT INTO audit_logs (
         actor_id, actor_email, actor_name, actor_role,
         action, entity_type, entity_id, entity_label,
         summary, details, ip_address, user_agent
       )
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10::jsonb, $11, $12)
       RETURNING id`,
      [
        data.actorId ?? null,
        data.actorEmail ?? null,
        data.actorName ?? null,
        data.actorRole ?? null,
        data.action,
        data.entityType,
        data.entityId ?? null,
        data.entityLabel,
        data.summary,
        JSON.stringify(data.details ?? {}),
        data.ipAddress ?? null,
        data.userAgent ?? null,
      ],
    );

    return result.rows[0].id;
  }

  async findAll(
    limit: number,
    offset: number,
    filters: AuditLogFilters,
  ): Promise<AuditLogRecord[]> {
    const { clause: whereClause, params } = buildAuditLogWhereClause(filters);
    const limitIndex = params.length + 1;
    const offsetIndex = params.length + 2;

    const result = await pool.query<AuditLogRecord>(
      `SELECT ${AUDIT_SELECT}
       FROM audit_logs
       ${whereClause}
       ORDER BY created_at DESC
       LIMIT $${limitIndex} OFFSET $${offsetIndex}`,
      [...params, limit, offset],
    );

    return result.rows;
  }

  async countAll(filters: AuditLogFilters): Promise<number> {
    const { clause: whereClause, params } = buildAuditLogWhereClause(filters);

    const result = await pool.query<{ count: string }>(
      `SELECT COUNT(*)::text AS count FROM audit_logs ${whereClause}`,
      params,
    );

    return Number(result.rows[0].count);
  }

  async findById(id: string): Promise<AuditLogRecord | null> {
    const result = await pool.query<AuditLogRecord>(
      `SELECT ${AUDIT_SELECT} FROM audit_logs WHERE id = $1`,
      [id],
    );
    return result.rows[0] ?? null;
  }
}

export const auditLogsRepository = new AuditLogsRepository();
