import { useCallback, useEffect, useRef, useState } from 'react';

import { Modal, ModalFooter, ModalFooterButton } from '@/components/ui';

import { concreteSamplingsService } from '@/services/concreteSamplings.service';

import { getErrorMessage } from '@/shared/utils/errors';

import { toastError } from '@/shared/utils/toast';



interface ConcreteReportPrintPreviewProps {

  isOpen: boolean;

  samplingId: string;

  samplingCode: string;

  onClose: () => void;

}



export function ConcreteReportPrintPreview({

  isOpen,

  samplingId,

  samplingCode,

  onClose,

}: ConcreteReportPrintPreviewProps) {

  const iframeRef = useRef<HTMLIFrameElement>(null);

  const [isLoading, setIsLoading] = useState(false);

  const [loadError, setLoadError] = useState<string | null>(null);



  useEffect(() => {

    if (!isOpen) {

      setLoadError(null);

      return;

    }



    let cancelled = false;



    async function loadReport() {

      setIsLoading(true);

      setLoadError(null);



      try {

        const html = await concreteSamplingsService.fetchReportHtml(samplingId);

        if (cancelled) return;



        const iframe = iframeRef.current;

        if (!iframe) return;



        iframe.srcdoc = html;

      } catch (error) {

        if (!cancelled) {

          const message = getErrorMessage(error);

          setLoadError(message);

          toastError(message);

        }

      } finally {

        if (!cancelled) {

          setIsLoading(false);

        }

      }

    }



    void loadReport();



    return () => {

      cancelled = true;

    };

  }, [isOpen, samplingId]);



  const handlePrint = useCallback(() => {

    const iframe = iframeRef.current;

    if (!iframe?.contentWindow) return;

    iframe.contentWindow.focus();

    iframe.contentWindow.print();

  }, []);



  return (

    <Modal

      isOpen={isOpen}

      onClose={onClose}

      title="Vista previa de impresión"

      description={`Reporte generado por el servidor — ${samplingCode}`}

      size="full"

      footer={

        <ModalFooter>

          <ModalFooterButton variant="ghost" onClick={onClose}>

            Cerrar

          </ModalFooterButton>

          <ModalFooterButton

            variant="primary"

            onClick={handlePrint}

            disabled={isLoading || Boolean(loadError)}

          >

            Imprimir

          </ModalFooterButton>

        </ModalFooter>

      }

    >

      <div className="flex min-h-[70vh] flex-col items-center justify-center bg-slate-200 p-4">

        {isLoading && (

          <p className="mb-3 text-sm text-muted">Generando reporte…</p>

        )}

        {loadError && (

          <p className="mb-3 text-sm text-danger">{loadError}</p>

        )}

        <iframe

          ref={iframeRef}

          title={`Vista previa del reporte ${samplingCode}`}

          className="h-[min(80vh,11in)] w-full max-w-[8.5in] border-0 bg-white shadow-lg"

        />

      </div>

    </Modal>

  );

}



function PrintIcon() {

  return (

    <svg viewBox="0 0 24 24" className="icon-stroke" aria-hidden="true">

      <path d="M7 9V4h10v5M7 18H5a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />

      <path d="M7 14h10v7H7z" />

    </svg>

  );

}



export function ReportPrintPreviewButton({

  onClick,

}: {

  onClick: () => void;

}) {

  return (

    <button

      type="button"

      className="inline-flex h-9 items-center gap-2 rounded-[10px] border border-border bg-surface px-3 text-sm font-medium text-[var(--brand-text)] transition-colors hover:bg-[var(--brand-bg)]"

      onClick={onClick}

      title="Vista previa de impresión"

    >

      <PrintIcon />

      <span className="hidden sm:inline">Vista previa</span>

    </button>

  );

}


