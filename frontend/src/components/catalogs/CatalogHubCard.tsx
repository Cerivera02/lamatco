import { Link } from 'react-router-dom';
import type { CatalogHubEntry } from '@/config/catalogHub';

interface CatalogHubCardProps {
  entry: CatalogHubEntry;
}

export function CatalogHubCard({ entry }: CatalogHubCardProps) {
  return (
    <Link
      to={`/catalogos/${entry.slug}`}
      className="group flex h-full min-h-[11rem] flex-col rounded-card border border-border bg-surface p-5 shadow-card transition hover:-translate-y-0.5 hover:border-primary hover:shadow-card-md sm:p-6"
    >
      <div className="mb-3 flex items-start justify-between gap-3">
        <h2 className="text-lg font-semibold text-[var(--brand-text)] group-hover:text-primary-dark">
          {entry.name}
        </h2>
        <span
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--brand-bg)] text-muted transition group-hover:bg-primary/10 group-hover:text-primary"
          aria-hidden="true"
        >
          →
        </span>
      </div>

      <p className="flex-1 text-sm leading-relaxed text-muted">{entry.description}</p>

      <p className="mt-5 text-xs font-semibold uppercase tracking-wide text-primary">
        Ver catálogo
      </p>
    </Link>
  );
}
