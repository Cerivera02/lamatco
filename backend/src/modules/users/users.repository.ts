import { pool } from '../../config/database';
import { SOFT_DELETE_FILTER, SOFT_DELETE_SET } from '../../shared/constants/soft-delete';
import { UserRole, TechnicianSpecialty } from '../../shared/types';
import { UserRecord } from './users.types';

const USER_COLUMNS = `
  id, email, password_hash, first_name, last_name,
  role, technician_specialties, is_active, must_change_password, created_at, updated_at
`;

const USER_NOT_DELETED = `WHERE ${SOFT_DELETE_FILTER}`;

export class UsersRepository {
  async findByEmail(email: string): Promise<UserRecord | null> {
    const result = await pool.query<UserRecord>(
      `SELECT ${USER_COLUMNS} FROM users ${USER_NOT_DELETED} AND email = $1`,
      [email.toLowerCase()],
    );
    return result.rows[0] ?? null;
  }

  async findById(id: string): Promise<UserRecord | null> {
    const result = await pool.query<UserRecord>(
      `SELECT ${USER_COLUMNS} FROM users ${USER_NOT_DELETED} AND id = $1`,
      [id],
    );
    return result.rows[0] ?? null;
  }

  async findAll(limit = 50, offset = 0, role?: UserRole): Promise<UserRecord[]> {
    const roleFilter = role ? 'AND role = $3' : '';
    const params: Array<number | UserRole> = role ? [limit, offset, role] : [limit, offset];

    const result = await pool.query<UserRecord>(
      `SELECT ${USER_COLUMNS} FROM users ${USER_NOT_DELETED} ${roleFilter}
       ORDER BY created_at DESC LIMIT $1 OFFSET $2`,
      params,
    );
    return result.rows;
  }

  async countAll(role?: UserRole): Promise<number> {
    const roleFilter = role ? 'AND role = $1' : '';
    const params = role ? [role] : [];

    const result = await pool.query<{ total: string }>(
      `SELECT COUNT(*)::text AS total FROM users ${USER_NOT_DELETED} ${roleFilter}`,
      params,
    );

    return Number(result.rows[0]?.total ?? 0);
  }

  async create(data: {
    email: string;
    passwordHash: string;
    firstName: string;
    lastName: string;
    role: UserRecord['role'];
    mustChangePassword?: boolean;
    technicianSpecialties?: TechnicianSpecialty[];
  }): Promise<UserRecord> {
    const result = await pool.query<UserRecord>(
      `INSERT INTO users (
         email, password_hash, first_name, last_name, role, technician_specialties, must_change_password
       )
       VALUES ($1, $2, $3, $4, $5, $6::technician_specialty[], $7)
       RETURNING ${USER_COLUMNS}`,
      [
        data.email.toLowerCase(),
        data.passwordHash,
        data.firstName,
        data.lastName,
        data.role,
        data.technicianSpecialties ?? [],
        data.mustChangePassword ?? false,
      ],
    );
    return result.rows[0];
  }

  async updatePassword(id: string, passwordHash: string): Promise<UserRecord | null> {
    const result = await pool.query<UserRecord>(
      `UPDATE users
       SET password_hash = $1, must_change_password = false
       WHERE id = $2 AND ${SOFT_DELETE_FILTER}
       RETURNING ${USER_COLUMNS}`,
      [passwordHash, id],
    );
    return result.rows[0] ?? null;
  }

  async resetPassword(id: string, passwordHash: string): Promise<UserRecord | null> {
    const result = await pool.query<UserRecord>(
      `UPDATE users
       SET password_hash = $1, must_change_password = true
       WHERE id = $2 AND ${SOFT_DELETE_FILTER}
       RETURNING ${USER_COLUMNS}`,
      [passwordHash, id],
    );
    return result.rows[0] ?? null;
  }

  async update(id: string, data: Partial<{
    firstName: string;
    lastName: string;
    role: UserRecord['role'];
    isActive: boolean;
    technicianSpecialties: TechnicianSpecialty[];
  }>): Promise<UserRecord | null> {
    const fields: string[] = [];
    const values: unknown[] = [];
    let paramIndex = 1;

    if (data.firstName !== undefined) {
      fields.push(`first_name = $${paramIndex++}`);
      values.push(data.firstName);
    }
    if (data.lastName !== undefined) {
      fields.push(`last_name = $${paramIndex++}`);
      values.push(data.lastName);
    }
    if (data.role !== undefined) {
      fields.push(`role = $${paramIndex++}`);
      values.push(data.role);
    }
    if (data.technicianSpecialties !== undefined) {
      fields.push(`technician_specialties = $${paramIndex++}::technician_specialty[]`);
      values.push(data.technicianSpecialties);
    }
    if (data.isActive !== undefined) {
      fields.push(`is_active = $${paramIndex++}`);
      values.push(data.isActive);
    }

    if (fields.length === 0) return this.findById(id);

    values.push(id);
    const result = await pool.query<UserRecord>(
      `UPDATE users SET ${fields.join(', ')} WHERE id = $${paramIndex} AND ${SOFT_DELETE_FILTER} RETURNING ${USER_COLUMNS}`,
      values,
    );
    return result.rows[0] ?? null;
  }

  async softDelete(id: string): Promise<boolean> {
    const result = await pool.query(
      `UPDATE users SET ${SOFT_DELETE_SET} WHERE id = $1 AND ${SOFT_DELETE_FILTER}`,
      [id],
    );
    return (result.rowCount ?? 0) > 0;
  }
}

export const usersRepository = new UsersRepository();
