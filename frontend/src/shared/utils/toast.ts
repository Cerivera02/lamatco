import { toast } from 'sonner';
import { getErrorMessage } from '@/shared/utils/errors';

export function toastError(error: unknown, fallback?: string): void {
  toast.error(getErrorMessage(error) || fallback || 'Ocurrió un error');
}

export function toastSuccess(message: string): void {
  toast.success(message);
}

export function toastInfo(message: string): void {
  toast.info(message);
}
