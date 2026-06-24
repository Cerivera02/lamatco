import { useAuth } from '@/context/AuthContext';
import { PwaInstallBanner } from '@/components/pwa/PwaInstallBanner';
import {
  ROLE_LABELS,
  UserRole,
  formatTechnicianSpecialties,
  normalizeTechnicianSpecialties,
} from '@/shared/types/auth';

export function DashboardPage() {
  const { user } = useAuth();

  if (!user) return null;

  return (
    <div className="space-y-6">
      <PwaInstallBanner />

      <section className="rounded-[18px] bg-gradient-to-br from-primary to-secondary p-8 text-white shadow-card-md">
        <p className="mb-2 text-sm uppercase tracking-wider opacity-85">Panel principal</p>
        <h1 className="mb-3 text-3xl font-bold md:text-4xl">Hola, {user.firstName}</h1>
        <p className="max-w-xl text-sm opacity-90 md:text-base">
          Has iniciado sesión correctamente. Desde aquí podrás gestionar reportes y demás módulos del sistema.
        </p>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <article className="rounded-card border border-border bg-surface p-5 shadow-card">
          <span className="mb-1 block text-xs text-muted">Nombre completo</span>
          <strong className="text-base">{user.firstName} {user.lastName}</strong>
        </article>

        <article className="rounded-card border border-border bg-surface p-5 shadow-card">
          <span className="mb-1 block text-xs text-muted">Correo</span>
          <strong className="text-base">{user.email}</strong>
        </article>

        <article className="rounded-card border border-border bg-surface p-5 shadow-card">
          <span className="mb-1 block text-xs text-muted">Rol</span>
          <strong className="text-base text-primary-dark">{ROLE_LABELS[user.role]}</strong>
        </article>

        {user.role === UserRole.TECNICO && (
          <article className="rounded-card border border-border bg-surface p-5 shadow-card">
            <span className="mb-1 block text-xs text-muted">Tipo de técnico</span>
            <strong className="text-base">
              {formatTechnicianSpecialties(normalizeTechnicianSpecialties(user.technicianSpecialties))}
            </strong>
          </article>
        )}

        <article className="rounded-card border border-border bg-surface p-5 shadow-card">
          <span className="mb-1 block text-xs text-muted">Estado</span>
          <strong className={`text-base ${user.isActive ? 'text-success' : 'text-danger'}`}>
            {user.isActive ? 'Activo' : 'Inactivo'}
          </strong>
        </article>
      </section>

      <section className="rounded-card border border-border bg-surface p-6 shadow-card">
        <h2 className="mb-4 text-lg font-semibold text-[var(--brand-text)]">Próximos módulos</h2>
        <ul className="list-disc space-y-1 pl-5 text-muted">
          <li>Reportes técnicos</li>
          <li>Gestión de clientes</li>
          <li>Panel de administración</li>
        </ul>
      </section>
    </div>
  );
}
