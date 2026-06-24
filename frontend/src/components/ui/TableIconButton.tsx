import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from 'react';
import { Link, type To } from 'react-router-dom';

const BASE_CLASS =
  'inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] border border-border bg-surface text-[var(--brand-text)] transition-colors hover:bg-[var(--brand-bg)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30 disabled:cursor-not-allowed disabled:opacity-50';

const PRIMARY_CLASS =
  'inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] border border-transparent bg-primary text-white transition-colors hover:bg-primary-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30 disabled:cursor-not-allowed disabled:opacity-50';

interface TableIconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  label: string;
  variant?: 'default' | 'primary';
  children: ReactNode;
}

interface TableIconLinkProps extends Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href'> {
  label: string;
  variant?: 'default' | 'primary';
  children: ReactNode;
  to?: To;
  href?: string;
}

export function TableActionGroup({ children }: { children: ReactNode }) {
  return <div className="flex items-center justify-center gap-1">{children}</div>;
}

export function TableIconButton({
  label,
  variant = 'default',
  className = '',
  children,
  ...props
}: TableIconButtonProps) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      className={`${variant === 'primary' ? PRIMARY_CLASS : BASE_CLASS} ${className}`.trim()}
      {...props}
    >
      {children}
    </button>
  );
}

export function TableIconLink({
  label,
  variant = 'default',
  className = '',
  children,
  to,
  href,
  ...props
}: TableIconLinkProps) {
  const linkClassName = `${variant === 'primary' ? PRIMARY_CLASS : BASE_CLASS} ${className}`.trim();

  if (to !== undefined) {
    return (
      <Link to={to} title={label} aria-label={label} className={linkClassName} {...props}>
        {children}
      </Link>
    );
  }

  return (
    <a href={href} title={label} aria-label={label} className={linkClassName} {...props}>
      {children}
    </a>
  );
}

function Icon({ children }: { children: ReactNode }) {
  return (
    <svg viewBox="0 0 24 24" className="h-[18px] w-[18px] fill-none stroke-current stroke-2" aria-hidden="true">
      {children}
    </svg>
  );
}

export function EditIcon() {
  return (
    <Icon>
      <path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" />
    </Icon>
  );
}

export function KeyIcon() {
  return (
    <Icon>
      <circle cx="8" cy="15" r="4" />
      <path d="m10.5 13.5 9-9a4 4 0 0 1 5.5-5.5l1 1a4 4 0 0 1-5.5 5.5l-1.5 1.5" />
    </Icon>
  );
}

export function ExternalLinkIcon() {
  return (
    <Icon>
      <path d="M15 3h6v6M10 14 21 3M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
    </Icon>
  );
}

export function RegisterIcon() {
  return (
    <Icon>
      <path d="M12 5v14M5 12h14" />
    </Icon>
  );
}

export function CheckIcon() {
  return (
    <Icon>
      <path d="M20 6 9 17l-5-5" />
    </Icon>
  );
}

export function PlusIcon() {
  return (
    <Icon>
      <path d="M12 5v14M5 12h14" />
    </Icon>
  );
}

export function ViewIcon() {
  return (
    <Icon>
      <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z" />
      <circle cx="12" cy="12" r="3" />
    </Icon>
  );
}
