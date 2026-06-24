export interface CatalogHubEntry {
  slug: string;
  name: string;
  description: string;
}

export const CATALOG_HUB_ENTRIES: CatalogHubEntry[] = [
  {
    slug: 'especimen',
    name: 'Espécimen',
    description:
      'Tipos de espécimen para códigos de muestreo de concreto (ej. cilindro, cubo).',
  },
];

export function findCatalogHubEntry(slug: string): CatalogHubEntry | undefined {
  return CATALOG_HUB_ENTRIES.find((entry) => entry.slug === slug);
}
