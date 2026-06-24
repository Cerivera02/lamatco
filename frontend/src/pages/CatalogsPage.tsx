import { CATALOG_HUB_ENTRIES } from '@/config/catalogHub';
import { CatalogHubCard } from '@/components/catalogs/CatalogHubCard';

export function CatalogsPage() {
  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-6">
      <header className="space-y-1">
        <p className="text-sm font-medium uppercase tracking-wider text-secondary-dark">
          Administración
        </p>
        <h1 className="text-2xl font-bold text-[var(--brand-text)] sm:text-3xl">Catálogos</h1>
        <p className="max-w-2xl text-sm text-muted sm:text-base">
          Selecciona un catálogo para administrar sus elementos con descripción y abreviación.
        </p>
      </header>

      <section className="grid gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3">
        {CATALOG_HUB_ENTRIES.map((entry) => (
          <CatalogHubCard key={entry.slug} entry={entry} />
        ))}
      </section>
    </div>
  );
}
