import type { AuditDetails, AuditFieldChange } from '@/shared/types/auditLog';

export function AuditLogDetails({ details }: { details: AuditDetails }) {
  const changes = details.changes ?? [];
  const contextEntries = Object.entries(details.context ?? {});

  if (changes.length === 0 && contextEntries.length === 0) {
    return <p className="text-sm text-muted">Sin detalle adicional.</p>;
  }

  return (
    <div className="space-y-4 text-sm">
      {changes.length > 0 && (
        <div>
          <p className="mb-2 font-semibold text-[var(--brand-text)]">Cambios registrados</p>
          <div className="overflow-x-auto rounded-card border border-border">
            <table className="min-w-full text-left text-sm">
              <thead className="bg-[var(--brand-bg)] text-xs uppercase tracking-wide text-muted">
                <tr>
                  <th className="px-3 py-2 font-medium">Campo</th>
                  <th className="px-3 py-2 font-medium">Antes</th>
                  <th className="px-3 py-2 font-medium">Después</th>
                </tr>
              </thead>
              <tbody>
                {changes.map((change: AuditFieldChange) => (
                  <tr key={`${change.field}-${change.label}`} className="border-t border-border">
                    <td className="px-3 py-2 font-medium">{change.label}</td>
                    <td className="px-3 py-2 text-muted">{change.before ?? '—'}</td>
                    <td className="px-3 py-2">{change.after ?? '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {contextEntries.length > 0 && (
        <div>
          <p className="mb-2 font-semibold text-[var(--brand-text)]">Contexto</p>
          <dl className="grid gap-2 sm:grid-cols-2">
            {contextEntries.map(([key, value]) => (
              <div key={key} className="rounded-card border border-border bg-[var(--brand-bg)] px-3 py-2">
                <dt className="text-xs uppercase tracking-wide text-muted">{formatContextKey(key)}</dt>
                <dd className="mt-1 font-medium text-[var(--brand-text)]">{formatContextValue(value)}</dd>
              </div>
            ))}
          </dl>
        </div>
      )}
    </div>
  );
}

function formatContextKey(key: string): string {
  const labels: Record<string, string> = {
    role: 'Rol',
    email: 'Correo',
    proyecto: 'Proyecto',
    cliente: 'Cliente',
    ensayosProgramados: 'Ensayos programados',
    cilindrosMuestreados: 'Cilindros muestreados',
    sesionesRevocadas: 'Sesiones revocadas',
    muestreo: 'Muestreo',
    edadDias: 'Edad (días)',
    porcentajeRequerido: '% f\'c requerido',
    cargaMinimaKg: 'Carga mínima (kg)',
    fcDiseno: "f'c de diseño",
    cantidadFotos: 'Cantidad de fotos',
    nombres: 'Archivos',
  };
  return labels[key] ?? key;
}

function formatContextValue(value: string | number | boolean | null): string {
  if (value === null || value === undefined) return '—';
  if (typeof value === 'boolean') return value ? 'Sí' : 'No';
  return String(value);
}
