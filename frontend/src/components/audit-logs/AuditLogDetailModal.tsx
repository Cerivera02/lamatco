import { AuditLogDetails } from '@/components/audit-logs/AuditLogDetails';
import { Modal, ModalFooter, ModalFooterButton } from '@/components/ui';
import { AUDIT_ACTION_LABELS } from '@/shared/types/auditLog';
import type { AuditLog } from '@/shared/types/auditLog';
import { formatDateTime } from '@/shared/utils/formatDateTime';

interface AuditLogDetailModalProps {
  log: AuditLog | null;
  onClose: () => void;
}

export function AuditLogDetailModal({ log, onClose }: AuditLogDetailModalProps) {
  const description = log
    ? [
        formatDateTime(log.createdAt),
        log.ipAddress ? `IP ${log.ipAddress}` : null,
      ]
        .filter(Boolean)
        .join(' · ')
    : undefined;

  return (
    <Modal
      isOpen={log !== null}
      onClose={onClose}
      title={log ? AUDIT_ACTION_LABELS[log.action] : 'Detalle del registro'}
      description={description}
      size="lg"
      footer={
        <ModalFooter>
          <ModalFooterButton onClick={onClose}>Cerrar</ModalFooterButton>
        </ModalFooter>
      }
    >
      {log && (
        <div className="space-y-4">
          <div className="rounded-card border border-border bg-[var(--brand-bg)] p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-muted">Resumen</p>
            <p className="mt-1 font-medium text-[var(--brand-text)]">{log.summary}</p>
            <p className="mt-2 text-sm text-muted">{log.entityLabel}</p>
          </div>
          <AuditLogDetails details={log.details} />
        </div>
      )}
    </Modal>
  );
}
