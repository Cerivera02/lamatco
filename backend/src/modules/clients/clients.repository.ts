import { PoolClient } from 'pg';
import { pool } from '../../config/database';
import { SOFT_DELETE_FILTER, SOFT_DELETE_SET } from '../../shared/constants/soft-delete';
import { ClientRecord, ClientWithUserRecord } from './clients.types';

const CLIENT_WITH_USER_SELECT = `
  c.id,
  c.user_id,
  c.company_name,
  c.phone,
  c.address,
  c.tax_id,
  c.notes,
  c.is_active,
  c.created_at,
  c.updated_at,
  u.email,
  u.first_name,
  u.last_name,
  u.is_active AS user_is_active
`;

const CLIENT_JOIN = `
  FROM clients c
  INNER JOIN users u ON u.id = c.user_id
  WHERE u.role = 'cliente'
    AND c.${SOFT_DELETE_FILTER}
    AND u.${SOFT_DELETE_FILTER}
`;

export class ClientsRepository {
  async countAll(): Promise<number> {
    const result = await pool.query<{ count: string }>(
      `SELECT COUNT(*)::text AS count ${CLIENT_JOIN}`,
    );
    return Number(result.rows[0].count);
  }

  async findAll(limit = 100, offset = 0): Promise<ClientWithUserRecord[]> {
    const result = await pool.query<ClientWithUserRecord>(
      `SELECT ${CLIENT_WITH_USER_SELECT}
       ${CLIENT_JOIN}
       ORDER BY c.created_at DESC
       LIMIT $1 OFFSET $2`,
      [limit, offset],
    );
    return result.rows;
  }

  async findById(id: string): Promise<ClientWithUserRecord | null> {
    const result = await pool.query<ClientWithUserRecord>(
      `SELECT ${CLIENT_WITH_USER_SELECT}
       ${CLIENT_JOIN}
       AND c.id = $1`,
      [id],
    );
    return result.rows[0] ?? null;
  }

  async findByUserId(userId: string): Promise<ClientRecord | null> {
    const result = await pool.query<ClientRecord>(
      `SELECT id, user_id, company_name, phone, address, tax_id, notes, is_active, created_at, updated_at
       FROM clients WHERE user_id = $1 AND ${SOFT_DELETE_FILTER}`,
      [userId],
    );
    return result.rows[0] ?? null;
  }

  async createWithUser(
    db: PoolClient,
    data: {
      email: string;
      passwordHash: string;
      firstName: string;
      lastName: string;
      companyName: string;
      phone?: string | null;
      address?: string | null;
      taxId?: string | null;
      notes?: string | null;
    },
  ): Promise<ClientWithUserRecord> {
    const userResult = await db.query<{ id: string }>(
      `INSERT INTO users (email, password_hash, first_name, last_name, role)
       VALUES ($1, $2, $3, $4, 'cliente')
       RETURNING id`,
      [data.email.toLowerCase(), data.passwordHash, data.firstName, data.lastName],
    );

    const userId = userResult.rows[0].id;

    const clientResult = await db.query<ClientRecord>(
      `INSERT INTO clients (user_id, company_name, phone, address, tax_id, notes)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING id, user_id, company_name, phone, address, tax_id, notes, is_active, created_at, updated_at`,
      [userId, data.companyName, data.phone ?? null, data.address ?? null, data.taxId ?? null, data.notes ?? null],
    );

    const client = clientResult.rows[0];

    return {
      ...client,
      email: data.email.toLowerCase(),
      first_name: data.firstName,
      last_name: data.lastName,
      user_is_active: true,
    };
  }

  async update(
    db: PoolClient,
    id: string,
    userId: string,
    data: {
      firstName?: string;
      lastName?: string;
      companyName?: string;
      phone?: string | null;
      address?: string | null;
      taxId?: string | null;
      notes?: string | null;
      isActive?: boolean;
      userIsActive?: boolean;
    },
  ): Promise<ClientWithUserRecord | null> {
    if (data.firstName !== undefined || data.lastName !== undefined || data.userIsActive !== undefined) {
      const userFields: string[] = [];
      const userValues: unknown[] = [];
      let idx = 1;

      if (data.firstName !== undefined) {
        userFields.push(`first_name = $${idx++}`);
        userValues.push(data.firstName);
      }
      if (data.lastName !== undefined) {
        userFields.push(`last_name = $${idx++}`);
        userValues.push(data.lastName);
      }
      if (data.userIsActive !== undefined) {
        userFields.push(`is_active = $${idx++}`);
        userValues.push(data.userIsActive);
      }

      if (userFields.length > 0) {
        userValues.push(userId);
        await db.query(
          `UPDATE users SET ${userFields.join(', ')} WHERE id = $${idx} AND ${SOFT_DELETE_FILTER}`,
          userValues,
        );
      }
    }

    const clientFields: string[] = [];
    const clientValues: unknown[] = [];
    let cIdx = 1;

    if (data.companyName !== undefined) {
      clientFields.push(`company_name = $${cIdx++}`);
      clientValues.push(data.companyName);
    }
    if (data.phone !== undefined) {
      clientFields.push(`phone = $${cIdx++}`);
      clientValues.push(data.phone);
    }
    if (data.address !== undefined) {
      clientFields.push(`address = $${cIdx++}`);
      clientValues.push(data.address);
    }
    if (data.taxId !== undefined) {
      clientFields.push(`tax_id = $${cIdx++}`);
      clientValues.push(data.taxId);
    }
    if (data.notes !== undefined) {
      clientFields.push(`notes = $${cIdx++}`);
      clientValues.push(data.notes);
    }
    if (data.isActive !== undefined) {
      clientFields.push(`is_active = $${cIdx++}`);
      clientValues.push(data.isActive);
    }

    if (clientFields.length > 0) {
      clientValues.push(id);
      await db.query(
        `UPDATE clients SET ${clientFields.join(', ')} WHERE id = $${cIdx} AND ${SOFT_DELETE_FILTER}`,
        clientValues,
      );
    }

    const result = await db.query<ClientWithUserRecord>(
      `SELECT ${CLIENT_WITH_USER_SELECT}
       ${CLIENT_JOIN}
       AND c.id = $1`,
      [id],
    );

    return result.rows[0] ?? null;
  }

  async softDelete(id: string): Promise<boolean> {
    const client = await pool.connect();
    try {
      await client.query('BEGIN');

      const clientRow = await client.query<{ user_id: string }>(
        `SELECT user_id FROM clients WHERE id = $1 AND ${SOFT_DELETE_FILTER}`,
        [id],
      );
      if (clientRow.rows.length === 0) {
        await client.query('ROLLBACK');
        return false;
      }

      const userId = clientRow.rows[0].user_id;

      await client.query(
        `UPDATE projects SET ${SOFT_DELETE_SET} WHERE client_id = $1 AND ${SOFT_DELETE_FILTER}`,
        [id],
      );
      await client.query(
        `UPDATE clients SET ${SOFT_DELETE_SET} WHERE id = $1 AND ${SOFT_DELETE_FILTER}`,
        [id],
      );
      await client.query(
        `UPDATE users SET ${SOFT_DELETE_SET} WHERE id = $1 AND ${SOFT_DELETE_FILTER}`,
        [userId],
      );

      await client.query('COMMIT');
      return true;
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }
}

export const clientsRepository = new ClientsRepository();
