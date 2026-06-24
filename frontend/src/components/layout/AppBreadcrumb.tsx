import { Link, useLocation } from 'react-router-dom';
import { buildBreadcrumbs } from '@/config/breadcrumbs';
import { useBreadcrumbContext } from '@/context/BreadcrumbContext';

export function AppBreadcrumb() {
  const location = useLocation();
  const { tailLabel } = useBreadcrumbContext();
  const items = buildBreadcrumbs(location.pathname, tailLabel);

  return (
    <div className="min-w-0 leading-tight">
      <Link
        to="/"
        className="block text-[0.72rem] font-medium uppercase tracking-wider text-secondary-dark hover:text-primary"
      >
        Lamatco
      </Link>

      <nav aria-label="Ruta de navegación" className="mt-0.5">
        <ol className="flex min-w-0 flex-wrap items-center gap-x-1.5 gap-y-1 text-sm leading-tight">
          {items.map((item, index) => {
            const isLast = index === items.length - 1;

            return (
              <li key={`${item.label}-${index}`} className="flex min-w-0 items-center gap-1.5">
                {index > 0 && (
                  <span className="text-muted" aria-hidden="true">
                    /
                  </span>
                )}

                {item.to && !isLast ? (
                  <Link
                    to={item.to}
                    className="truncate text-muted hover:text-primary hover:underline"
                  >
                    {item.label}
                  </Link>
                ) : (
                  <span
                    className="truncate text-base font-semibold text-[var(--brand-text)]"
                    aria-current={isLast ? 'page' : undefined}
                  >
                    {item.label}
                  </span>
                )}
              </li>
            );
          })}
        </ol>
      </nav>
    </div>
  );
}
