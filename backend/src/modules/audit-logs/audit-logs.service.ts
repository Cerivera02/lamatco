import {
  AuditRequestContext,
  RecordAuditInput,
} from '../../shared/audit/audit.types';
import { usersRepository } from '../users/users.repository';
import { auditLogsRepository } from './audit-logs.repository';
import {
  PublicAuditLog,
  toPublicAuditLog,
} from './audit-logs.types';
import {
  buildPaginationMeta,
  PaginatedResult,
  resolvePagination,
} from '../../shared/types/pagination';
import { NotFoundError } from '../../shared/errors/AppError';
import { AuditLogsListQueryInput } from './audit-logs.validation';

export class AuditLogsService {
  async record(input: RecordAuditInput): Promise<void> {
    try {
      let actorName = input.actorName ?? null;
      let actorEmail = input.actor?.email ?? null;
      let actorRole = input.actor?.role ?? null;
      const actorId = input.actor?.id ?? null;

      if (input.actor?.id && !actorName) {
        const user = await usersRepository.findById(input.actor.id);
        if (user) {
          actorName = `${user.first_name} ${user.last_name}`.trim();
          actorEmail = user.email;
          actorRole = user.role;
        }
      }

      await auditLogsRepository.insert({
        actorId,
        actorEmail,
        actorName,
        actorRole,
        action: input.action,
        entityType: input.entityType,
        entityId: input.entityId,
        entityLabel: input.entityLabel,
        summary: input.summary,
        details: input.details,
        ipAddress: input.ipAddress,
        userAgent: input.userAgent,
      });
    } catch (error) {
      console.error('No se pudo registrar la bitácora:', error);
    }
  }

  async recordFromContext(
    context: AuditRequestContext | undefined,
    input: Omit<RecordAuditInput, 'actor' | 'ipAddress' | 'userAgent' | 'actorName'>,
  ): Promise<void> {
    if (!context) return;

    await this.record({
      ...input,
      actor: context.actor,
      actorName: context.actorName,
      ipAddress: context.ipAddress,
      userAgent: context.userAgent,
    });
  }

  async getAll(query: AuditLogsListQueryInput): Promise<PaginatedResult<PublicAuditLog>> {
    const { page, limit, offset } = resolvePagination(query);
    const filters = {
      action: query.action,
      entityType: query.entityType,
      actorId: query.actorId,
      samplingId: query.samplingId,
      search: query.search,
      fromDate: query.fromDate,
      toDate: query.toDate,
    };

    const [rows, total] = await Promise.all([
      auditLogsRepository.findAll(limit, offset, filters),
      auditLogsRepository.countAll(filters),
    ]);

    return {
      items: rows.map(toPublicAuditLog),
      pagination: buildPaginationMeta(page, limit, total),
    };
  }

  async getById(id: string): Promise<PublicAuditLog> {
    const row = await auditLogsRepository.findById(id);
    if (!row) throw new NotFoundError('Registro de bitácora no encontrado');
    return toPublicAuditLog(row);
  }
}

export const auditLogsService = new AuditLogsService();
