import type { ReactNode } from 'react';

interface FormLabelProps {
  htmlFor: string;
  required?: boolean;
  children: ReactNode;
}

export function FormLabel({ htmlFor, required, children }: FormLabelProps) {
  return (
    <label htmlFor={htmlFor} className="label-field">
      {children}
      {required && (
        <span className="text-danger" aria-hidden="true">
          {' '}*
        </span>
      )}
    </label>
  );
}
