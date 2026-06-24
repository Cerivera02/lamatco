import { useEffect, useState, type FormEvent } from 'react';
import { Modal, ModalFooter, ModalFooterButton, FormLabel } from '@/components/ui';
import type { User } from '@/shared/types/auth';
import { ROLE_LABELS, UserRole } from '@/shared/types/auth';
import type { ResetUserPasswordPayload } from '@/shared/types/user';

interface UserResetPasswordModalProps {
  isOpen: boolean;
  isSubmitting: boolean;
  user: User | null;
  onClose: () => void;
  onSubmit: (id: string, payload: ResetUserPasswordPayload) => Promise<void>;
}

const FORM_ID = 'user-reset-password-form';

export function UserResetPasswordModal({
  isOpen,
  isSubmitting,
  user,
  onClose,
  onSubmit,
}: UserResetPasswordModalProps) {
  const [password, setPassword] = useState('');

  useEffect(() => {
    if (!isOpen) {
      setPassword('');
    }
  }, [isOpen, user?.id]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!user) return;
    await onSubmit(user.id, { password });
  }

  function handleClose() {
    if (isSubmitting) return;
    onClose();
  }

  if (!user) return null;

  const mustChangeOnLogin = user.role === UserRole.TECNICO;

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title="Restablecer contraseña"
      description={`Define una contraseña temporal para ${user.firstName} ${user.lastName} (${ROLE_LABELS[user.role]}).${
        mustChangeOnLogin ? ' Deberá cambiarla al iniciar sesión.' : ''
      }`}
      size="md"
      preventClose={isSubmitting}
      footer={
        <ModalFooter>
          <ModalFooterButton variant="ghost" onClick={handleClose} disabled={isSubmitting}>
            Cancelar
          </ModalFooterButton>
          <ModalFooterButton variant="primary" type="submit" form={FORM_ID} disabled={isSubmitting}>
            {isSubmitting ? 'Guardando...' : 'Restablecer contraseña'}
          </ModalFooterButton>
        </ModalFooter>
      }
    >
      <form id={FORM_ID} className="space-y-4" onSubmit={handleSubmit}>
        <div className="rounded-card border border-border bg-[var(--brand-bg)] p-4 text-sm">
          <p>
            <span className="text-muted">Correo:</span> <strong>{user.email}</strong>
          </p>
        </div>

        <div className="flex flex-col gap-2">
          <FormLabel htmlFor="resetPassword" required>
            Nueva contraseña temporal
          </FormLabel>
          <input
            id="resetPassword"
            type="password"
            className="input-field"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
            minLength={8}
            disabled={isSubmitting}
            autoComplete="new-password"
          />
          <p className="text-xs text-muted">Mínimo 8 caracteres. Se cerrarán las sesiones activas del usuario.</p>
        </div>
      </form>
    </Modal>
  );
}
