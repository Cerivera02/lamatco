import {
  CheckIcon,
  RegisterIcon,
  TableIconButton,
} from '@/components/ui';
import {
  ConcreteReportPrintPreview,
  ReportPrintPreviewButton,
} from '@/components/concrete-samplings/ConcreteReportPrintPreview';
import { useState } from 'react';
import type {
  ConcreteSampling,
  SamplingReportRow,
} from "@/shared/types/concreteSampling";
import {
  ConcreteReportStatus,
  formatReportCompliance,
  formatReportComplianceResult,
  formatReportLoadKg,
  formatReportStrength,
} from "@/shared/types/concreteSampling";
import { formatDate } from "@/shared/utils/formatDate";
import { formatDateTime } from "@/shared/utils/formatDateTime";

interface ConcreteReportSheetProps {
  sampling: ConcreteSampling;
  onRegisterTest?: (row: SamplingReportRow) => void;
  compact?: boolean;
}

export function ConcreteReportSheet({
  sampling,
  onRegisterTest,
  compact = false,
}: ConcreteReportSheetProps) {
  const { reportSheet, designStrength } = sampling;
  const [isPrintPreviewOpen, setIsPrintPreviewOpen] = useState(false);

  return (
    <>
    <div className="overflow-hidden rounded-card border border-border">
      <div className="border-b border-border bg-[var(--brand-bg)] px-4 py-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-sm font-semibold text-[var(--brand-text)]">
              Reporte de compresión — {sampling.code}
            </p>
            <p className="text-xs text-muted">
              f&apos;c de diseño: {designStrength} kg/cm² · Avance:{" "}
              {reportSheet.completedTests}/{reportSheet.totalTests} ensayos
            </p>
          </div>
          <ReportPrintPreviewButton onClick={() => setIsPrintPreviewOpen(true)} />
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="min-w-full text-center text-sm">
          <thead className="border-b border-border bg-surface">
            <tr className="text-xs uppercase tracking-wide text-muted">
              <th className="px-4 py-3 text-center font-medium">Ensayo</th>
              <th className="px-4 py-3 text-center font-medium">Programado</th>
              <th className="px-4 py-3 text-center font-medium">% f&apos;c requerido</th>
              <th className="px-4 py-3 text-center font-medium">Carga (kg)</th>
              <th className="px-4 py-3 text-center font-medium">% f&apos;c logrado</th>
              <th className="px-4 py-3 text-center font-medium">Resultado</th>
              {!compact && (
                <th className="px-4 py-3 text-center font-medium">
                  Fecha ensayo
                </th>
              )}
              {onRegisterTest && (
                <th className="px-4 py-3 text-center font-medium">Acciones</th>
              )}
            </tr>
          </thead>
          <tbody>
            {reportSheet.rows.map((row) => {
              const isPending = row.status === ConcreteReportStatus.PENDIENTE;

              return (
                <tr
                  key={row.testId}
                  className="border-b border-border last:border-b-0"
                >
                  <td className="px-4 py-3 font-medium text-[var(--brand-text)]">
                    {row.label}
                  </td>
                  <td className="px-4 py-3 text-muted">
                    {formatDate(row.scheduledTestDate)}
                  </td>
                  <td className="px-4 py-3">
                    <span className="font-medium text-[var(--brand-text)]">
                      {row.requiredFcPercent}%
                    </span>
                    <p className="mt-0.5 text-xs text-muted">
                      Mín. {formatReportLoadKg(row.minimumRequiredLoadKg)}
                    </p>
                  </td>
                  <td className="px-4 py-3">
                    <span className={isPending ? "text-muted" : "font-medium"}>
                      {formatReportLoadKg(row.loadKg)}
                    </span>
                    {!isPending && row.strengthKgCm2 != null && (
                      <p className="mt-0.5 text-xs text-muted">
                        {formatReportStrength(row.strengthKgCm2)}
                      </p>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <span className={isPending ? "text-muted" : "font-medium"}>
                      {formatReportCompliance(row.compliancePercent)}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={
                        isPending
                          ? "text-muted"
                          : row.complies
                            ? "font-semibold text-success"
                            : "font-semibold text-danger"
                      }
                    >
                      {formatReportComplianceResult(row.complies)}
                    </span>
                  </td>
                  {!compact && (
                    <td className="px-4 py-3 text-muted">
                      {row.testedAt ? formatDateTime(row.testedAt) : "---"}
                    </td>
                  )}
                  {onRegisterTest && (
                    <td className="px-4 py-3 text-center">
                      {isPending ? (
                        <TableIconButton
                          label="Registrar ensayo"
                          variant="primary"
                          onClick={() => onRegisterTest(row)}
                        >
                          <RegisterIcon />
                        </TableIconButton>
                      ) : (
                        <span
                          className="inline-flex h-9 w-9 items-center justify-center text-muted"
                          title="Completado"
                          aria-label="Completado"
                        >
                          <CheckIcon />
                        </span>
                      )}
                    </td>
                  )}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>

    <ConcreteReportPrintPreview
      isOpen={isPrintPreviewOpen}
      samplingId={sampling.id}
      samplingCode={sampling.code}
      onClose={() => setIsPrintPreviewOpen(false)}
    />
    </>
  );
}
