import { pool } from '../../config/database';
import { SOFT_DELETE_FILTER, SOFT_DELETE_SET } from '../../shared/constants/soft-delete';
import { normalizeAbbreviation, SpecimenRecord } from './specimens.types';

const SPECIMEN_SELECT = `
  id,
  description,
  abbreviation,
  sort_order,
  is_active,
  created_at,
  updated_at
`;

export class SpecimensRepository {
  async countAll(includeInactive = true): Promise<number> {
    const activeFilter = includeInactive ? '' : 'AND is_active = TRUE';
    const result = await pool.query<{ count: string }>(
      `SELECT COUNT(*)::text AS count
       FROM specimens
       WHERE ${SOFT_DELETE_FILTER}
       ${activeFilter}`,
    );
    return Number(result.rows[0].count);
  }

  async findAll(
    limit: number,
    offset: number,
    includeInactive = true,
  ): Promise<SpecimenRecord[]> {
    const activeFilter = includeInactive ? '' : 'AND is_active = TRUE';
    const result = await pool.query<SpecimenRecord>(
      `SELECT ${SPECIMEN_SELECT}
       FROM specimens
       WHERE ${SOFT_DELETE_FILTER}
       ${activeFilter}
       ORDER BY sort_order ASC, description ASC
       LIMIT $1 OFFSET $2`,
      [limit, offset],
    );
    return result.rows;
  }

  async findAllActive(): Promise<SpecimenRecord[]> {
    const result = await pool.query<SpecimenRecord>(
      `SELECT ${SPECIMEN_SELECT}
       FROM specimens
       WHERE ${SOFT_DELETE_FILTER}
         AND is_active = TRUE
       ORDER BY sort_order ASC, description ASC`,
    );
    return result.rows;
  }

  async findById(id: string): Promise<SpecimenRecord | null> {
    const result = await pool.query<SpecimenRecord>(
      `SELECT ${SPECIMEN_SELECT}
       FROM specimens
       WHERE id = $1 AND ${SOFT_DELETE_FILTER}`,
      [id],
    );
    return result.rows[0] ?? null;
  }

  async findActiveById(id: string): Promise<SpecimenRecord | null> {
    const result = await pool.query<SpecimenRecord>(
      `SELECT ${SPECIMEN_SELECT}
       FROM specimens
       WHERE id = $1
         AND ${SOFT_DELETE_FILTER}
         AND is_active = TRUE`,
      [id],
    );
    return result.rows[0] ?? null;
  }

  async findByAbbreviation(
    abbreviation: string,
    excludeId?: string,
  ): Promise<SpecimenRecord | null> {
    const params: unknown[] = [normalizeAbbreviation(abbreviation)];
    let excludeClause = '';

    if (excludeId) {
      excludeClause = 'AND id <> $2';
      params.push(excludeId);
    }

    const result = await pool.query<SpecimenRecord>(
      `SELECT ${SPECIMEN_SELECT}
       FROM specimens
       WHERE abbreviation = $1
         AND ${SOFT_DELETE_FILTER}
         ${excludeClause}`,
      params,
    );
    return result.rows[0] ?? null;
  }

  async create(data: {
    description: string;
    abbreviation: string;
    sortOrder?: number;
    isActive?: boolean;
  }): Promise<SpecimenRecord> {
    const result = await pool.query<SpecimenRecord>(
      `INSERT INTO specimens (description, abbreviation, sort_order, is_active)
       VALUES ($1, $2, $3, $4)
       RETURNING ${SPECIMEN_SELECT}`,
      [
        data.description.trim(),
        normalizeAbbreviation(data.abbreviation),
        data.sortOrder ?? 0,
        data.isActive ?? true,
      ],
    );
    return result.rows[0];
  }

  async update(
    id: string,
    data: {
      description?: string;
      abbreviation?: string;
      sortOrder?: number;
      isActive?: boolean;
    },
  ): Promise<SpecimenRecord | null> {
    const fields: string[] = [];
    const values: unknown[] = [];
    let idx = 1;

    if (data.description !== undefined) {
      fields.push(`description = $${idx++}`);
      values.push(data.description.trim());
    }
    if (data.abbreviation !== undefined) {
      fields.push(`abbreviation = $${idx++}`);
      values.push(normalizeAbbreviation(data.abbreviation));
    }
    if (data.sortOrder !== undefined) {
      fields.push(`sort_order = $${idx++}`);
      values.push(data.sortOrder);
    }
    if (data.isActive !== undefined) {
      fields.push(`is_active = $${idx++}`);
      values.push(data.isActive);
    }

    if (fields.length === 0) {
      return this.findById(id);
    }

    values.push(id);
    const result = await pool.query<SpecimenRecord>(
      `UPDATE specimens
       SET ${fields.join(', ')}
       WHERE id = $${idx} AND ${SOFT_DELETE_FILTER}
       RETURNING ${SPECIMEN_SELECT}`,
      values,
    );
    return result.rows[0] ?? null;
  }

  async softDelete(id: string): Promise<boolean> {
    const result = await pool.query(
      `UPDATE specimens SET ${SOFT_DELETE_SET} WHERE id = $1 AND ${SOFT_DELETE_FILTER}`,
      [id],
    );
    return (result.rowCount ?? 0) > 0;
  }
}

export const specimensRepository = new SpecimensRepository();
