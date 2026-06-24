import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { CompleteReportModal } from '@/components/concrete-samplings/CompleteReportModal';
import { ConcreteSamplingReportView } from '@/components/concrete-samplings/ConcreteSamplingReportView';
import { ListPageState } from '@/components/layout/ListPageLayout';
import { useAuth } from '@/context/AuthContext';
import { useBreadcrumbTail } from '@/context/BreadcrumbContext';
import { concreteSamplingsService } from '@/services/concreteSamplings.service';
import type { CompressionReport, ConcreteSampling, SamplingReportRow } from '@/shared/types/concreteSampling';
import { UserRole } from '@/shared/types/auth';
import { findCompressionReport } from '@/shared/types/concreteSampling';
import { canCompleteCompressionReport } from '@/shared/utils/concreteSamplingPermissions';
import { toastError, toastSuccess } from '@/shared/utils/toast';

export function ConcreteSamplingReportPage() {
  const { user } = useAuth();
  const canRegisterTests = user ? canCompleteCompressionReport(user) : false;
  const showAuditLog = user?.role === UserRole.ADMINISTRADOR;
  const { samplingId } = useParams<{ samplingId: string }>();
  const [sampling, setSampling] = useState<ConcreteSampling | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [hasLoadError, setHasLoadError] = useState(false);
  const [selectedReport, setSelectedReport] = useState<CompressionReport | null>(null);
  const [isCompleteOpen, setIsCompleteOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const loadSampling = useCallback(async () => {
    if (!samplingId) return;

    setIsLoading(true);
    setHasLoadError(false);

    try {
      const data = await concreteSamplingsService.getById(samplingId);
      setSampling(data);
    } catch (error) {
      setHasLoadError(true);
      setSampling(null);
      toastError(error, 'No se pudo cargar el reporte');
    } finally {
      setIsLoading(false);
    }
  }, [samplingId]);

  useEffect(() => {
    loadSampling();
  }, [loadSampling]);

  useBreadcrumbTail(sampling ? `Reporte ${sampling.code}` : 'Reporte');

  function handleRegisterTest(row: SamplingReportRow) {
    if (!sampling) return;

    const report = findCompressionReport(sampling, row.testId);
    if (!report) {
      toastError(new Error('Ensayo no encontrado'));
      return;
    }

    setSelectedReport(report);
    setIsCompleteOpen(true);
  }

  async function handleCompleteReport(
    payload: Parameters<typeof concreteSamplingsService.completeReport>[2],
  ) {
    if (!sampling || !selectedReport) return;

    setIsSubmitting(true);
    try {
      const updated = await concreteSamplingsService.completeReport(
        sampling.id,
        selectedReport.id,
        payload,
      );
      setIsCompleteOpen(false);
      setSelectedReport(null);
      setSampling(updated);
      toastSuccess('Ensayo registrado. El reporte se actualizó automáticamente.');
    } catch (error) {
      toastError(error);
    } finally {
      setIsSubmitting(false);
    }
  }

  if (!samplingId) {
    return (
      <ListPageState>
        <p className="font-medium text-[var(--brand-text)]">Reporte no encontrado</p>
        <Link to="/muestreos-concreto" className="btn-primary mt-4 sm:w-auto">
          Volver al listado
        </Link>
      </ListPageState>
    );
  }

  if (isLoading) {
    return (
      <ListPageState>
        <div className="flex items-center gap-3 text-muted">
          <div className="h-8 w-8 animate-spin rounded-full border-[3px] border-border border-t-primary" />
          Cargando reporte...
        </div>
      </ListPageState>
    );
  }

  if (hasLoadError || !sampling) {
    return (
      <ListPageState>
        <p className="font-medium text-[var(--brand-text)]">No se pudo cargar el reporte</p>
        <div className="mt-4 flex flex-wrap justify-center gap-3">
          <button type="button" className="btn-primary sm:w-auto" onClick={loadSampling}>
            Reintentar
          </button>
          <Link to="/muestreos-concreto" className="btn-ghost sm:w-auto">
            Volver al listado
          </Link>
        </div>
      </ListPageState>
    );
  }

  return (
    <>
      <div className="flex min-h-0 flex-1 flex-col gap-6 overflow-hidden">
        <div className="shrink-0">
          <Link
            to="/muestreos-concreto"
            className="text-sm font-medium text-primary hover:underline"
          >
            ← Volver al listado
          </Link>
          <h1 className="mt-2 text-2xl font-bold text-[var(--brand-text)]">
            Reporte {sampling.code}
          </h1>
          <p className="mt-1 text-sm text-muted">
            {sampling.project.client.companyName} — {sampling.project.name}
          </p>
        </div>

        <div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-card border border-border bg-surface shadow-card">
          <div className="min-h-0 flex-1 overflow-y-auto p-4 sm:p-6">
            <ConcreteSamplingReportView
              sampling={sampling}
              onRegisterTest={canRegisterTests ? handleRegisterTest : undefined}
              showAuditLog={showAuditLog}
            />
          </div>
        </div>
      </div>

      <CompleteReportModal
        isOpen={isCompleteOpen}
        isSubmitting={isSubmitting}
        sampling={sampling}
        report={selectedReport}
        onClose={() => {
          setIsCompleteOpen(false);
          setSelectedReport(null);
        }}
        onSubmit={handleCompleteReport}
      />
    </>
  );
}
