import bcrypt from 'bcryptjs';
import { pool } from '../../config/database';
import { ConflictError, NotFoundError } from '../../shared/errors/AppError';
import {
  buildPaginationMeta,
  PaginatedResult,
  resolvePagination,
} from '../../shared/types/pagination';
import { PaginationQueryInput } from '../../shared/validation/pagination';
import { AuditAction, AuditEntityType, AuditRequestContext } from '../../shared/audit/audit.types';
import { buildFieldChanges } from '../../shared/audit/audit.utils';
import { auditLogsService } from '../audit-logs/audit-logs.service';
import { usersRepository } from '../users/users.repository';
import { clientsRepository } from './clients.repository';
import { toPublicClient, PublicClient } from './clients.types';
import { CreateClientInput, UpdateClientInput } from './clients.validation';

const SALT_ROUNDS = 12;

const CLIENT_FIELD_LABELS: Record<string, string> = {
  firstName: 'Nombre de contacto',
  lastName: 'Apellido de contacto',
  companyName: 'Empresa',
  phone: 'Teléfono',
  address: 'Dirección',
  taxId: 'RFC',
  notes: 'Notas',
  isActive: 'Cliente activo',
  userIsActive: 'Usuario activo',
};

function clientAuditSnapshot(client: PublicClient) {
  return {
    firstName: client.firstName,
    lastName: client.lastName,
    companyName: client.companyName,
    phone: client.phone,
    address: client.address,
    taxId: client.taxId,
    notes: client.notes,
    isActive: client.isActive,
    userIsActive: client.userIsActive,
  };
}

export class ClientsService {
  async getAll(query: PaginationQueryInput): Promise<PaginatedResult<PublicClient>> {
    const { page, limit, offset } = resolvePagination(query);
    const [clients, total] = await Promise.all([
      clientsRepository.findAll(limit, offset),
      clientsRepository.countAll(),
    ]);

    return {
      items: clients.map(toPublicClient),
      pagination: buildPaginationMeta(page, limit, total),
    };
  }

  async getById(id: string): Promise<PublicClient> {
    const client = await clientsRepository.findById(id);
    if (!client) throw new NotFoundError('Cliente no encontrado');
    return toPublicClient(client);
  }

  async create(input: CreateClientInput, audit?: AuditRequestContext): Promise<PublicClient> {
    const existing = await usersRepository.findByEmail(input.email);
    if (existing) throw new ConflictError('El email ya está registrado');

    const passwordHash = await bcrypt.hash(input.password, SALT_ROUNDS);
    const db = await pool.connect();

    try {
      await db.query('BEGIN');

      const client = await clientsRepository.createWithUser(db, {
        email: input.email,
        passwordHash,
        firstName: input.firstName,
        lastName: input.lastName,
        companyName: input.companyName,
        phone: input.phone,
        address: input.address,
        taxId: input.taxId,
        notes: input.notes,
      });

      await db.query('COMMIT');
      const publicClient = toPublicClient(client);

      await auditLogsService.recordFromContext(audit, {
        action: AuditAction.CLIENT_CREATE,
        entityType: AuditEntityType.CLIENT,
        entityId: publicClient.id,
        entityLabel: publicClient.companyName,
        summary: `Cliente registrado: ${publicClient.companyName}`,
        details: {
          changes: buildFieldChanges({}, clientAuditSnapshot(publicClient), CLIENT_FIELD_LABELS),
          context: { email: publicClient.email },
        },
      });

      return publicClient;
    } catch (error) {
      await db.query('ROLLBACK');
      throw error;
    } finally {
      db.release();
    }
  }

  async update(
    id: string,
    input: UpdateClientInput,
    audit?: AuditRequestContext,
  ): Promise<PublicClient> {
    const existing = await clientsRepository.findById(id);
    if (!existing) throw new NotFoundError('Cliente no encontrado');

    const db = await pool.connect();

    try {
      await db.query('BEGIN');

      const updated = await clientsRepository.update(db, id, existing.user_id, {
        firstName: input.firstName,
        lastName: input.lastName,
        companyName: input.companyName,
        phone: input.phone,
        address: input.address,
        taxId: input.taxId,
        notes: input.notes,
        isActive: input.isActive,
        userIsActive: input.userIsActive,
      });

      await db.query('COMMIT');

      if (!updated) throw new NotFoundError('Cliente no encontrado');

      const publicClient = toPublicClient(updated);
      const before = clientAuditSnapshot(toPublicClient(existing));
      const after = clientAuditSnapshot(publicClient);

      await auditLogsService.recordFromContext(audit, {
        action: AuditAction.CLIENT_UPDATE,
        entityType: AuditEntityType.CLIENT,
        entityId: publicClient.id,
        entityLabel: publicClient.companyName,
        summary: `Cliente actualizado: ${publicClient.companyName}`,
        details: { changes: buildFieldChanges(before, after, CLIENT_FIELD_LABELS) },
      });

      return publicClient;
    } catch (error) {
      await db.query('ROLLBACK');
      throw error;
    } finally {
      db.release();
    }
  }
}

export const clientsService = new ClientsService();
