import type { ColumnDef } from '@tanstack/react-table';
import { TableIconButton, ViewIcon } from '@/components/ui';
import {
  AUDIT_ACTION_LABELS,
  AUDIT_ENTITY_LABELS,
  type AuditLog,
} from '@/shared/types/auditLog';
import { ROLE_LABELS } from '@/shared/types/auth';
import { formatDateTime } from '@/shared/utils/formatDateTime';

export function buildAuditLogColumns(
  onOpenDetails: (logId: string) => void,
): ColumnDef<AuditLog>[] {
  return [
    {
      id: 'createdAt',
      header: 'Fecha',
      cell: ({ row }) => (
        <span className="whitespace-nowrap text-sm">{formatDateTime(row.original.createdAt)}</span>
      ),
    },
    {
      id: 'actor',
      header: 'Usuario',
      cell: ({ row }) => {
        const { actor } = row.original;
        return (
          <div className="text-left text-sm">
            <p className="font-medium text-[var(--brand-text)]">
              {actor.name ?? actor.email ?? 'Sistema'}
            </p>
            {actor.role && <p className="text-xs text-muted">{ROLE_LABELS[actor.role]}</p>}
          </div>
        );
      },
    },
    {
      id: 'action',
      header: 'Acción',
      cell: ({ row }) => (
        <span className="text-sm font-medium">{AUDIT_ACTION_LABELS[row.original.action]}</span>
      ),
    },
    {
      id: 'entity',
      header: 'Entidad',
      cell: ({ row }) => (
        <div className="text-left text-sm">
          <p className="font-medium">{AUDIT_ENTITY_LABELS[row.original.entityType]}</p>
          <p className="text-xs text-muted">{row.original.entityLabel}</p>
        </div>
      ),
    },
    {
      id: 'summary',
      header: 'Resumen',
      cell: ({ row }) => (
        <p className="mx-auto max-w-md text-left text-sm text-[var(--brand-text)]">
          {row.original.summary}
        </p>
      ),
    },
    {
      id: 'details',
      header: 'Detalle',
      cell: ({ row }) => (
        <TableIconButton
          label="Ver detalle"
          onClick={() => onOpenDetails(row.original.id)}
        >
          <ViewIcon />
        </TableIconButton>
      ),
    },
  ];
}
