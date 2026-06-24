import { findCatalogHubEntry } from '@/config/catalogHub';
import { NAV_ITEMS } from '@/config/navigation';

export interface BreadcrumbItem {
  label: string;
  to?: string;
}

function resolveCatalogTailLabel(pathname: string): string | null {
  const match = pathname.match(/^\/catalogos\/([^/]+)/);
  if (!match) {
    return null;
  }

  return findCatalogHubEntry(match[1])?.name ?? null;
}

export function buildBreadcrumbs(pathname: string, tailLabel?: string | null): BreadcrumbItem[] {
  if (pathname === '/') {
    return [{ label: 'Inicio' }];
  }

  const navItem = NAV_ITEMS.find((item) => {
    if (item.end) {
      return pathname === item.to;
    }

    return pathname === item.to || pathname.startsWith(`${item.to}/`);
  });

  if (!navItem) {
    return [];
  }

  if (pathname === navItem.to) {
    return [{ label: navItem.label }];
  }

  if (pathname.startsWith(`${navItem.to}/`)) {
    const resolvedTail =
      tailLabel ??
      (navItem.to === '/catalogos' ? resolveCatalogTailLabel(pathname) : null) ??
      'Detalle';

    return [
      { label: navItem.label, to: navItem.to },
      { label: resolvedTail },
    ];
  }

  return [{ label: navItem.label }];
}
