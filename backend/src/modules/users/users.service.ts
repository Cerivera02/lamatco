import bcrypt from 'bcryptjs';
import { ConflictError, ForbiddenError, NotFoundError } from '../../shared/errors/AppError';
import {
  buildPaginationMeta,
  PaginatedResult,
  resolvePagination,
} from '../../shared/types/pagination';
import { refreshTokensRepository } from '../auth/auth.repository';
import { AuditAction, AuditEntityType, AuditRequestContext } from '../../shared/audit/audit.types';
import { buildFieldChanges, roleAuditLabel } from '../../shared/audit/audit.utils';
import { auditLogsService } from '../audit-logs/audit-logs.service';
import { usersRepository } from './users.repository';
import { toPublicUser, PublicUser } from './users.types';
import { UserRole } from '../../shared/types';
import {
  CreateUserInput,
  ResetUserPasswordInput,
  UpdateUserInput,
  UsersListQueryInput,
} from './users.validation';

const SALT_ROUNDS = 12;

const USER_FIELD_LABELS: Record<string, string> = {
  firstName: 'Nombre',
  lastName: 'Apellido',
  role: 'Rol',
  isActive: 'Estado',
  technicianSpecialties: 'Especialidades de técnico',
};

function userAuditSnapshot(user: PublicUser) {
  return {
    firstName: user.firstName,
    lastName: user.lastName,
    role: roleAuditLabel(user.role),
    isActive: user.isActive,
    technicianSpecialties: user.technicianSpecialties.join(', ') || null,
  };
}

export class UsersService {
  async getAll(query: UsersListQueryInput): Promise<PaginatedResult<PublicUser>> {
    const { page, limit, offset } = resolvePagination(query);
    const [users, total] = await Promise.all([
      usersRepository.findAll(limit, offset, query.role),
      usersRepository.countAll(query.role),
    ]);

    return {
      items: users.map(toPublicUser),
      pagination: buildPaginationMeta(page, limit, total),
    };
  }

  async getById(id: string): Promise<PublicUser> {
    const user = await usersRepository.findById(id);
    if (!user) throw new NotFoundError('Usuario no encontrado');
    return toPublicUser(user);
  }

  async create(input: CreateUserInput, audit?: AuditRequestContext): Promise<PublicUser> {
    const existing = await usersRepository.findByEmail(input.email);
    if (existing) throw new ConflictError('El email ya está registrado');

    const passwordHash = await bcrypt.hash(input.password, SALT_ROUNDS);
    const user = await usersRepository.create({
      email: input.email,
      passwordHash,
      firstName: input.firstName,
      lastName: input.lastName,
      role: input.role,
      mustChangePassword: input.role === UserRole.TECNICO,
      technicianSpecialties:
        input.role === UserRole.TECNICO ? input.technicianSpecialties ?? [] : [],
    });

    const publicUser = toPublicUser(user);

    await auditLogsService.recordFromContext(audit, {
      action: AuditAction.USER_CREATE,
      entityType: AuditEntityType.USER,
      entityId: publicUser.id,
      entityLabel: publicUser.email,
      summary: `Usuario creado: ${publicUser.firstName} ${publicUser.lastName} (${publicUser.email})`,
      details: {
        changes: buildFieldChanges({}, userAuditSnapshot(publicUser), USER_FIELD_LABELS),
        context: { role: publicUser.role },
      },
    });

    return publicUser;
  }

  async update(
    id: string,
    input: UpdateUserInput,
    audit?: AuditRequestContext,
  ): Promise<PublicUser> {
    const existing = await usersRepository.findById(id);
    if (!existing) throw new NotFoundError('Usuario no encontrado');

    if (input.technicianSpecialties !== undefined && existing.role !== UserRole.TECNICO) {
      throw new ForbiddenError('Solo los técnicos pueden tener tipos asignados');
    }

    const user = await usersRepository.update(id, {
      firstName: input.firstName,
      lastName: input.lastName,
      role: input.role,
      isActive: input.isActive,
      technicianSpecialties: input.technicianSpecialties,
    });
    if (!user) throw new NotFoundError('Usuario no encontrado');

    const before = userAuditSnapshot(toPublicUser(existing));
    const publicUser = toPublicUser(user);
    const after = userAuditSnapshot(publicUser);

    await auditLogsService.recordFromContext(audit, {
      action: AuditAction.USER_UPDATE,
      entityType: AuditEntityType.USER,
      entityId: publicUser.id,
      entityLabel: publicUser.email,
      summary: `Usuario actualizado: ${publicUser.firstName} ${publicUser.lastName}`,
      details: { changes: buildFieldChanges(before, after, USER_FIELD_LABELS) },
    });

    return publicUser;
  }

  async resetPassword(
    id: string,
    input: ResetUserPasswordInput,
    audit?: AuditRequestContext,
  ): Promise<PublicUser> {
    const user = await usersRepository.findById(id);
    if (!user) throw new NotFoundError('Usuario no encontrado');

    const passwordHash = await bcrypt.hash(input.password, SALT_ROUNDS);
    const updatedUser = await usersRepository.resetPassword(id, passwordHash);
    if (!updatedUser) throw new NotFoundError('Usuario no encontrado');

    await refreshTokensRepository.revokeAllForUser(id);

    const publicUser = toPublicUser(updatedUser);

    await auditLogsService.recordFromContext(audit, {
      action: AuditAction.USER_RESET_PASSWORD,
      entityType: AuditEntityType.USER,
      entityId: publicUser.id,
      entityLabel: publicUser.email,
      summary: `Contraseña restablecida para ${publicUser.firstName} ${publicUser.lastName}`,
      details: {
        context: {
          sesionesRevocadas: true,
        },
      },
    });

    return publicUser;
  }
}

export const usersService = new UsersService();
