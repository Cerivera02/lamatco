import { z } from 'zod';
import { paginationQuerySchema } from '../../shared/validation/pagination';
import { AuditAction, AuditEntityType } from '../../shared/audit/audit.types';

export const auditLogsListQuerySchema = paginationQuerySchema.extend({
  action: z.nativeEnum(AuditAction).optional(),
  entityType: z.nativeEnum(AuditEntityType).optional(),
  actorId: z.string().uuid('ID de usuario inválido').optional(),
  samplingId: z.string().uuid('ID de muestreo inválido').optional(),
  search: z.string().max(200).optional(),
  fromDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Fecha inválida (use YYYY-MM-DD)')
    .optional(),
  toDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Fecha inválida (use YYYY-MM-DD)')
    .optional(),
});

export const auditLogIdParamSchema = z.object({
  id: z.string().uuid('ID de bitácora inválido'),
});

export type AuditLogsListQueryInput = z.infer<typeof auditLogsListQuerySchema>;
