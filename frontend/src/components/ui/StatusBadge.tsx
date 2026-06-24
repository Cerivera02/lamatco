type StatusBadgeVariant = 'success' | 'danger';

interface StatusBadgeProps {
  label: string;
  variant: StatusBadgeVariant;
}

const variantClasses: Record<StatusBadgeVariant, string> = {
  success: 'bg-primary-light text-primary-dark',
  danger: 'bg-danger-bg text-danger',
};

export function StatusBadge({ label, variant }: StatusBadgeProps) {
  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${variantClasses[variant]}`}
    >
      {label}
    </span>
  );
}
