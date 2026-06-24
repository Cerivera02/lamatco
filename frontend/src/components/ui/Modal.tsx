import { useEffect, useId, type ReactNode } from 'react';
import { createPortal } from 'react-dom';

export type ModalSize = 'sm' | 'md' | 'lg' | 'xl' | '2xl' | 'full';

const SIZE_CLASSES: Record<ModalSize, string> = {
  sm: 'max-w-sm',
  md: 'max-w-md',
  lg: 'max-w-lg',
  xl: 'max-w-xl',
  '2xl': 'max-w-2xl',
  full: 'max-w-[min(100%,64rem)] w-full',
};

export interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  size?: ModalSize;
  children: ReactNode;
  footer?: ReactNode;
  /** Evita cerrar al hacer clic fuera o con Escape */
  preventClose?: boolean;
}

export function Modal({
  isOpen,
  onClose,
  title,
  description,
  size = 'md',
  children,
  footer,
  preventClose = false,
}: ModalProps) {
  const titleId = useId();
  const descriptionId = useId();

  useEffect(() => {
    if (!isOpen) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape' && !preventClose) {
        onClose();
      }
    }

    document.addEventListener('keydown', handleKeyDown);
    document.body.classList.add('modal-open');

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.classList.remove('modal-open');
    };
  }, [isOpen, onClose, preventClose]);

  if (!isOpen) return null;

  function handleOverlayClick() {
    if (!preventClose) onClose();
  }

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-end justify-center p-4 sm:items-center"
      role="presentation"
    >
      <div
        className="absolute inset-0 bg-slate-900/50 backdrop-blur-[1px]"
        onClick={handleOverlayClick}
        aria-hidden="true"
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={description ? descriptionId : undefined}
        className={`relative z-10 flex w-full ${SIZE_CLASSES[size]} max-h-[min(90dvh,900px)] flex-col overflow-hidden rounded-[18px] border border-border bg-surface shadow-card-lg`}
      >
        <header className="flex shrink-0 items-start justify-between gap-3 border-b border-border px-6 py-4">
          <div className="min-w-0 pr-2">
            <h2 id={titleId} className="text-xl font-bold text-[var(--brand-text)]">
              {title}
            </h2>
            {description && (
              <p id={descriptionId} className="mt-1 text-sm text-muted">
                {description}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={preventClose}
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-muted transition-colors hover:bg-[var(--brand-bg)] hover:text-[var(--brand-text)] disabled:cursor-not-allowed disabled:opacity-50"
            aria-label="Cerrar modal"
          >
            <svg viewBox="0 0 24 24" className="icon-stroke" aria-hidden="true">
              <path d="M6 6l12 12M18 6 6 18" />
            </svg>
          </button>
        </header>

        <div className="min-h-0 flex-1 overflow-y-auto px-6 py-4">
          {children}
        </div>

        {footer && (
          <footer className="shrink-0 border-t border-border bg-[var(--brand-bg)]/40 px-6 py-4">
            {footer}
          </footer>
        )}
      </div>
    </div>,
    document.body,
  );
}

interface ModalFooterProps {
  children: ReactNode;
  align?: 'end' | 'between' | 'start';
}

export function ModalFooter({ children, align = 'end' }: ModalFooterProps) {
  const alignClass = {
    end: 'sm:justify-end',
    between: 'sm:justify-between',
    start: 'sm:justify-start',
  }[align];

  return (
    <div className={`flex flex-col-reverse gap-2 sm:flex-row ${alignClass}`}>
      {children}
    </div>
  );
}

interface ModalFooterButtonProps {
  children: ReactNode;
  variant?: 'primary' | 'ghost' | 'danger';
  type?: 'button' | 'submit' | 'reset';
  form?: string;
  disabled?: boolean;
  onClick?: () => void;
}

const BUTTON_VARIANTS = {
  primary: 'btn-primary sm:!w-auto',
  ghost: 'btn-ghost sm:!w-auto',
  danger: 'inline-flex w-full items-center justify-center gap-2 rounded-[10px] border border-red-200 bg-danger-bg px-4 py-3 font-medium text-danger transition-colors hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-70 sm:w-auto',
};

export function ModalFooterButton({
  children,
  variant = 'ghost',
  type = 'button',
  form,
  disabled,
  onClick,
}: ModalFooterButtonProps) {
  return (
    <button
      type={type}
      form={form}
      disabled={disabled}
      onClick={onClick}
      className={BUTTON_VARIANTS[variant]}
    >
      {children}
    </button>
  );
}
