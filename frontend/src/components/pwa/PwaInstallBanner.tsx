import { usePwaInstall } from '@/hooks/usePwaInstall';
import { toastSuccess } from '@/shared/utils/toast';

function AppIcon() {
  return (
    <img
      src="/pwa-icon.svg"
      alt=""
      className="h-12 w-12 rounded-[12px] bg-white p-1.5 shadow-card"
      width={48}
      height={48}
    />
  );
}

function ShareIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="inline-block h-4 w-4 fill-none stroke-current stroke-2"
      aria-hidden="true"
    >
      <path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8" />
      <polyline points="16 6 12 2 8 6" />
      <line x1="12" x2="12" y1="2" y2="15" />
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4 fill-none stroke-current stroke-2" aria-hidden="true">
      <path d="M18 6 6 18M6 6l12 12" />
    </svg>
  );
}

export function PwaInstallBanner() {
  const { isVisible, isIos, canInstall, isInstalling, install, dismiss } = usePwaInstall();

  if (!isVisible) {
    return null;
  }

  async function handleInstall() {
    const accepted = await install();
    if (accepted) {
      toastSuccess('Lamatco se está instalando en tu dispositivo.');
    }
  }

  return (
    <section
      className="rounded-card border border-primary/20 bg-gradient-to-br from-primary-light to-surface p-4 shadow-card"
      aria-label="Instalar aplicación"
    >
      <div className="flex gap-3">
        <AppIcon />

        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h2 className="text-base font-semibold text-[var(--brand-text)]">
                {isIos ? 'Añade Lamatco a tu inicio' : 'Instala Lamatco'}
              </h2>
              <p className="mt-1 text-sm text-muted">
                {isIos
                  ? 'Accede más rápido como si fuera una app nativa.'
                  : 'Un toque para añadirla a la pantalla de inicio y abrirla sin el navegador.'}
              </p>
            </div>

            <button
              type="button"
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-[8px] text-muted transition-colors hover:bg-white/70 hover:text-[var(--brand-text)]"
              onClick={dismiss}
              aria-label="Ocultar aviso de instalación"
            >
              <CloseIcon />
            </button>
          </div>

          {isIos ? (
            <ol className="mt-3 space-y-2 text-sm text-[var(--brand-text)]">
              <li className="flex gap-2">
                <span className="font-semibold text-primary">1.</span>
                <span>
                  Toca <ShareIcon /> <strong>Compartir</strong> en la barra de Safari.
                </span>
              </li>
              <li className="flex gap-2">
                <span className="font-semibold text-primary">2.</span>
                <span>
                  Elige <strong>Añadir a pantalla de inicio</strong>.
                </span>
              </li>
              <li className="flex gap-2">
                <span className="font-semibold text-primary">3.</span>
                <span>Confirma con <strong>Añadir</strong>.</span>
              </li>
            </ol>
          ) : (
            <button
              type="button"
              className="btn-primary mt-3 w-full sm:w-auto"
              onClick={() => void handleInstall()}
              disabled={!canInstall || isInstalling}
            >
              {isInstalling ? 'Instalando…' : 'Instalar con un clic'}
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
