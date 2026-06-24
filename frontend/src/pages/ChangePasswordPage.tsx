import { useState, type FormEvent } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { FormLabel } from '@/components/ui';
import { useAuth } from '@/context/AuthContext';
import { toastError, toastSuccess } from '@/shared/utils/toast';

export function ChangePasswordPage() {
  const { user, changePassword } = useAuth();
  const navigate = useNavigate();
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!user) {
    return null;
  }

  if (!user.mustChangePassword) {
    return <Navigate to="/" replace />;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (newPassword !== confirmPassword) {
      toastError(new Error('Las contraseñas no coinciden'));
      return;
    }

    setIsSubmitting(true);
    try {
      await changePassword({ currentPassword, newPassword, confirmPassword });
      toastSuccess('Contraseña actualizada. Ya puedes usar el sistema.');
      navigate('/', { replace: true });
    } catch (error) {
      toastError(error);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="relative grid min-h-screen place-items-center overflow-hidden p-6">
      <div
        className="absolute inset-0 -z-10 bg-gradient-to-b from-primary-light via-[var(--brand-bg)] to-[var(--brand-bg)]"
        aria-hidden="true"
      />
      <div
        className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_top_left,rgba(29,78,216,0.18),transparent_35%),radial-gradient(circle_at_bottom_right,rgba(14,165,233,0.16),transparent_30%)]"
        aria-hidden="true"
      />

      <div className="w-full max-w-md rounded-[18px] border border-white/80 bg-white/90 p-8 shadow-card-lg backdrop-blur-md">
        <div className="mb-7 text-center">
          <div className="mx-auto mb-4 grid h-14 w-14 place-items-center rounded-2xl bg-primary text-xl font-bold text-white">
            L
          </div>
          <h1 className="mb-2 text-2xl font-bold text-[var(--brand-text)]">
            Cambia tu contraseña
          </h1>
          <p className="text-sm text-muted">
            Es tu primer acceso. Define una contraseña personal que solo tú conozcas para continuar.
          </p>
        </div>

        <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
          <div className="flex flex-col gap-2">
            <FormLabel htmlFor="currentPassword" required>
              Contraseña temporal
            </FormLabel>
            <input
              id="currentPassword"
              type="password"
              autoComplete="current-password"
              className="input-field"
              value={currentPassword}
              onChange={(event) => setCurrentPassword(event.target.value)}
              required
              disabled={isSubmitting}
            />
          </div>

          <div className="flex flex-col gap-2">
            <FormLabel htmlFor="newPassword" required>
              Nueva contraseña
            </FormLabel>
            <input
              id="newPassword"
              type="password"
              autoComplete="new-password"
              className="input-field"
              value={newPassword}
              onChange={(event) => setNewPassword(event.target.value)}
              required
              minLength={8}
              disabled={isSubmitting}
            />
          </div>

          <div className="flex flex-col gap-2">
            <FormLabel htmlFor="confirmPassword" required>
              Confirmar nueva contraseña
            </FormLabel>
            <input
              id="confirmPassword"
              type="password"
              autoComplete="new-password"
              className="input-field"
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
              required
              minLength={8}
              disabled={isSubmitting}
            />
          </div>

          <button type="submit" className="btn-primary" disabled={isSubmitting}>
            {isSubmitting ? 'Guardando...' : 'Guardar contraseña'}
          </button>
        </form>
      </div>
    </div>
  );
}
