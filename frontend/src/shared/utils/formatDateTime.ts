import { format } from 'date-fns';

export function formatDateTime(value: string): string {
  return new Intl.DateTimeFormat('es-MX', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(value));
}

export function parseIsoDate(value?: string | Date | null): Date | null {
  if (value == null) return null;
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

export function dateToIso(value: Date): string {
  return value.toISOString();
}

/** @deprecated Usar DatePickerField con Date */
export function toDatetimeLocalValue(value?: string | Date): string {
  const date = value ? new Date(value) : new Date();
  const offset = date.getTimezoneOffset();
  const local = new Date(date.getTime() - offset * 60_000);
  return local.toISOString().slice(0, 16);
}

/** @deprecated Usar dateToIso */
export function datetimeLocalToIso(value: string): string {
  return new Date(value).toISOString();
}

export function todayDate(): Date {
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  return now;
}

export function todayDateInputValue(): string {
  return format(todayDate(), 'yyyy-MM-dd');
}

export function toApiDateString(value: Date): string {
  return format(value, 'yyyy-MM-dd');
}

export function parseApiDateString(value: string): Date {
  const [year, month, day] = value.split('-').map(Number);
  return new Date(year, month - 1, day);
}
