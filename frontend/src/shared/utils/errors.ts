import { ApiError } from '@/services/api';

export function getErrorMessage(error: unknown): string {
  if (error instanceof ApiError) {
    if (error.errors) {
      const firstError = Object.values(error.errors)[0]?.[0];
      if (firstError) return firstError;
    }
    return error.message;
  }

  if (error instanceof Error) {
    return error.message;
  }

  return 'Ocurrió un error inesperado';
}
