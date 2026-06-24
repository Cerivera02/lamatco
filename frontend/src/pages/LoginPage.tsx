import { useState, type FormEvent } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { FormLabel } from '@/components/ui';
import { useAuth } from '@/context/AuthContext';
import { toastError } from '@/shared/utils/toast';

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from ?? '/';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSubmitting(true);

    try {
      const loggedInUser = await login({ email, password });
      navigate(loggedInUser.mustChangePassword ? '/cambiar-contrasena' : from, {
        replace: true,
      });
    } catch (err) {
      toastError(err);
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
          <h1 className="mb-2 text-2xl font-bold text-[var(--brand-text)]">Bienvenido a Lamatco</h1>
          <p className="text-sm text-muted">
            Ingresa tus credenciales para acceder al sistema de reportes.
          </p>
        </div>

        <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
          <div className="flex flex-col gap-2">
            <FormLabel htmlFor="email" required>
              Correo electrónico
            </FormLabel>
            <input
              id="email"
              type="email"
              autoComplete="email"
              placeholder="admin@lamatco.com"
              className="input-field"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              disabled={isSubmitting}
            />
          </div>

          <div className="flex flex-col gap-2">
            <FormLabel htmlFor="password" required>
              Contraseña
            </FormLabel>
            <input
              id="password"
              type="password"
              autoComplete="current-password"
              placeholder="••••••••"
              className="input-field"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              disabled={isSubmitting}
            />
          </div>

          <button type="submit" className="btn-primary" disabled={isSubmitting}>
            {isSubmitting ? 'Iniciando sesión...' : 'Iniciar sesión'}
          </button>
        </form>

        <p className="mt-5 text-center text-xs text-muted">
          ¿Primera vez? Ejecuta{' '}
          <code className="rounded-md bg-[var(--brand-bg)] px-1.5 py-0.5">npm run seed</code>{' '}
          en el backend para crear el usuario administrador.
        </p>
      </div>
    </div>
  );
}
