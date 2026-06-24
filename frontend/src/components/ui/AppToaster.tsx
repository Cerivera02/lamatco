import { Toaster } from 'sonner';

export function AppToaster() {
  return (
    <Toaster
      position="top-right"
      closeButton
      richColors
      duration={5000}
      toastOptions={{
        classNames: {
          toast: 'font-sans !rounded-[12px] !border !border-border !shadow-card-md',
          title: '!text-[var(--brand-text)] !font-medium',
          description: '!text-muted',
          closeButton: '!border-border !bg-surface !text-muted hover:!text-[var(--brand-text)]',
          error: '!border-red-200 !bg-danger-bg',
          success: '!border-emerald-200 !bg-emerald-50',
          info: '!border-sky-200 !bg-secondary-light',
        },
      }}
    />
  );
}
